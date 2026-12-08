const client = require('../src/lib/client')
const comments = require('../src/comments')

jest.mock('../src/lib/client', () => ({
  comments: {
    create: jest.fn(),
    get: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    reply: jest.fn()
  },
  files: { getComments: jest.fn() }
}))

const fileID = '42'
const commentID = '17'
const comment = { id: commentID, message: 'Looks good' }

beforeEach(() => jest.resetAllMocks())

test('creates a comment on the requested file', async () => {
  client.comments.create.mockResolvedValue(comment)

  await expect(comments('Looks good', { file: fileID }, { _name: 'create' })).resolves.toEqual(comment)
  expect(client.comments.create).toHaveBeenCalledWith(fileID, 'Looks good')
})

test('gets the requested comment', async () => {
  client.comments.get.mockResolvedValue(comment)

  await expect(comments(commentID, {}, { _name: 'get' })).resolves.toEqual(comment)
  expect(client.comments.get).toHaveBeenCalledWith(commentID)
})

test('lists comments on the requested file', async () => {
  const page = { entries: [comment] }
  client.files.getComments.mockResolvedValue(page)

  await expect(comments(fileID, {}, { _name: 'get-comments' })).resolves.toEqual(page)
  expect(client.files.getComments).toHaveBeenCalledWith(fileID)
})

test('updates the specified comment with the new message', async () => {
  const updated = { ...comment, message: 'Updated message' }
  client.comments.update.mockResolvedValue(updated)

  await expect(comments('Updated message', { comment: commentID }, { _name: 'update' })).resolves.toEqual(updated)
  expect(client.comments.update).toHaveBeenCalledWith(commentID, { message: 'Updated message' })
})

test('replies to the specified comment', async () => {
  const reply = { id: '18', message: 'Thanks' }
  client.comments.reply.mockResolvedValue(reply)

  await expect(comments('Thanks', { comment: commentID }, { _name: 'reply' })).resolves.toEqual(reply)
  expect(client.comments.reply).toHaveBeenCalledWith(commentID, 'Thanks')
})

test('deletes the requested comment', async () => {
  client.comments.delete.mockResolvedValue(undefined)

  await expect(comments(commentID, {}, { _name: 'delete' })).resolves.toBe('Comment deleted')
  expect(client.comments.delete).toHaveBeenCalledWith(commentID)
})
