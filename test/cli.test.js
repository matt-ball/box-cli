const { spawnSync } = require('child_process')
const path = require('path')

const cli = path.join(__dirname, '../index.js')
const fixture = path.join(__dirname, 'fixtures/cli-client.js')

function runBox (...args) {
  const result = spawnSync(process.execPath, ['--require', fixture, cli, ...args], {
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'production' },
    timeout: 5000
  })
  if (result.error) throw result.error
  return result
}

test('lists the file commands in help output', () => {
  const { status, stdout, stderr } = runBox('file', '--help')

  expect(status).toBe(0)
  expect(stdout).toContain('download [options] <fileId>')
  expect(stderr).toBe('')
})

test('rejects a missing comment ID before dispatch', () => {
  const { status, stdout, stderr } = runBox('comments', 'get')

  expect(status).toBe(1)
  expect(stdout).toBe('')
  expect(stderr).toContain("missing required argument 'commentID'")
})

test('prints metadata for the requested file', () => {
  const { status, stdout, stderr } = runBox('file', 'get', '42')

  expect(status).toBe(0)
  expect(stderr).toBe('')
  expect(stdout).toMatch(/id: .*'42'/)
  expect(stdout).toContain('quarterly-report.pdf')
})

test('prints the latest message for the requested comment', () => {
  const { status, stdout, stderr } = runBox('comments', 'get', '17')

  expect(status).toBe(0)
  expect(stderr).toBe('')
  expect(stdout).toMatch(/id: .*'17'/)
  expect(stdout).toContain('Approved for publishing')
})
