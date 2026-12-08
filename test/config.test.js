const fs = require('fs')
const os = require('os')
const path = require('path')

let config
let home

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), 'box-cli-'))
  const homedir = jest.spyOn(os, 'homedir').mockReturnValue(home)
  try {
    jest.isolateModules(() => {
      config = require('../src/lib/config')
    })
  } finally {
    homedir.mockRestore()
  }
})

afterEach(() => {
  fs.rmSync(home, { recursive: true })
})

test('reads back saved credentials from the CLI configuration file', () => {
  const credentials = { clientCreds: { clientID: 'test-client' }, tokenInfo: { accessToken: 'test-token' } }

  config.set(credentials)

  expect(JSON.parse(fs.readFileSync(path.join(home, '.box.json'), 'utf8'))).toEqual(credentials)
  expect(config.get()).toEqual(credentials)
})

test('returns no configuration when the file does not exist', () => {
  expect(config.get()).toBeUndefined()
})

test('returns no configuration when the saved JSON is invalid', () => {
  fs.writeFileSync(path.join(home, '.box.json'), '{')

  expect(config.get()).toBeUndefined()
})
