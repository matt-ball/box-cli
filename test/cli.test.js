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

describe('file-requests', () => {
  test('prints the requested file request', () => {
    const { status, stdout, stderr } = runBox('file-requests', 'get', '61')

    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout).toMatch(/id: .*'61'/)
    expect(stdout).toContain('Document intake')
  })

  test('copies a file request to the requested folder and prints the new ID', () => {
    const options = JSON.stringify({ folder: { id: '301', type: 'folder' }, title: 'Copied intake' })
    const { status, stdout, stderr } = runBox('file-requests', 'copy', options, '--file-request', '61')

    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout).toMatch(/id: .*'62'/)
    expect(stdout).toContain('Copied intake')
  })

  test('updates the specified file request with the requested fields', () => {
    const options = JSON.stringify({ title: 'Updated intake', is_email_required: false })
    const { status, stdout, stderr } = runBox('file-requests', 'update', options, '-f', '61')

    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout).toContain('Updated intake')
    expect(stdout).toMatch(/is_email_required: .*false/)
  })

  test('confirms deletion of the specified file request', () => {
    const { status, stdout, stderr } = runBox('file-requests', 'delete', '61')

    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout.trim()).toBe('File request deleted')
  })

  test.each([
    ['get', [], 'fileRequestId'],
    ['copy', ['--file-request', '61'], 'options'],
    ['update', ['-f', '61'], 'options'],
    ['delete', [], 'fileRequestId']
  ])('%s rejects a missing positional argument', (command, flags, argument) => {
    const { status, stdout, stderr } = runBox('file-requests', command, ...flags)

    expect(status).toBe(1)
    expect(stdout).toBe('')
    expect(stderr).toContain(`missing required argument '${argument}'`)
  })

  test.each([
    ['copy', { folder: { id: '301', type: 'folder' } }],
    ['update', { title: 'Updated intake' }]
  ])('%s requires the file request ID flag', (command, options) => {
    const { status, stdout, stderr } = runBox('file-requests', command, JSON.stringify(options))

    expect(status).toBe(1)
    expect(stdout).toBe('')
    expect(stderr.trim()).toBe("error: required option '-f, --file-request <fileRequestID>' not specified")
  })
})
