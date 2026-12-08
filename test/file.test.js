const fs = require('fs')
const os = require('os')
const path = require('path')
const { Readable } = require('stream')
const client = require('../src/lib/client')
const log = require('../src/lib/logger')
const file = require('../src/file')

jest.mock('../src/lib/client', () => ({
  files: {
    uploadFile: jest.fn(),
    get: jest.fn(),
    getReadStream: jest.fn(),
    delete: jest.fn()
  }
}))
jest.mock('../src/lib/logger', () => jest.fn())

const fileID = '42'
const source = path.join(__dirname, 'data/img.png')

beforeEach(() => jest.resetAllMocks())

test('uploads the source bytes under the basename in the requested folder', async () => {
  const uploaded = { entries: [{ id: fileID, name: 'img.png' }] }
  const chunks = []
  client.files.uploadFile.mockImplementation(async (folder, name, stream) => {
    for await (const chunk of stream) chunks.push(chunk)
    return uploaded
  })

  await expect(file(source, { folder: '0' }, { _name: 'upload' })).resolves.toEqual(uploaded)
  expect(client.files.uploadFile).toHaveBeenCalledWith('0', 'img.png', expect.any(fs.ReadStream))
  expect(Buffer.concat(chunks)).toEqual(fs.readFileSync(source))
})

test('gets metadata for the requested file', async () => {
  const metadata = { id: fileID, name: 'img.png' }
  client.files.get.mockResolvedValue(metadata)

  await expect(file(fileID, {}, { _name: 'get' })).resolves.toEqual(metadata)
  expect(client.files.get).toHaveBeenCalledWith(fileID)
})

test('downloads the file bytes to the requested path before returning', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'box-cli-'))
  const destination = path.join(directory, 'downloaded-img.png')
  const bytes = fs.readFileSync(source)
  client.files.getReadStream.mockResolvedValue(Readable.from([bytes]))

  try {
    await expect(file(fileID, { path: destination }, { _name: 'download' })).resolves.toBe('Download complete!')
    expect(client.files.getReadStream).toHaveBeenCalledWith(fileID)
    expect(fs.readFileSync(destination)).toEqual(bytes)
  } finally {
    fs.rmSync(directory, { recursive: true })
  }
})

test('deletes the requested file', async () => {
  client.files.delete.mockResolvedValue(undefined)

  await expect(file(fileID, {}, { _name: 'delete' })).resolves.toBe('File deleted!')
  expect(client.files.delete).toHaveBeenCalledWith(fileID)
})

test.each([
  [401, 'You may need to run'],
  [404, 'The specified file or folder could not be found.'],
  [409, 'A file or folder with that name already exists.'],
  [503, 'Box temporarily unavailable']
])('reports the SDK error for status %i', async (statusCode, message) => {
  client.files.get.mockRejectedValue(Object.assign(new Error('Box temporarily unavailable'), { statusCode }))

  await expect(file(fileID, {}, { _name: 'get' })).resolves.toBeUndefined()
  expect(log).toHaveBeenCalledWith(expect.stringContaining(message))
})
