const assert = require('assert').strict
const BoxSDK = require('box-node-sdk')

const clientPath = require.resolve('../../src/lib/client')
const fileRequestPath = '/file_requests/61'
const fileRequestClient = BoxSDK.getBasicClient('test-token')

fileRequestClient.get = async (path) => {
  assert.equal(path, fileRequestPath)
  return { id: '61', title: 'Document intake' }
}
fileRequestClient.post = async (path, { body }) => {
  assert.equal(path, `${fileRequestPath}/copy`)
  assert.deepEqual(body, { folder: { id: '301', type: 'folder' }, title: 'Copied intake' })
  return { id: '62', title: body.title }
}
fileRequestClient.put = async (path, { body }) => {
  assert.equal(path, fileRequestPath)
  assert.deepEqual(body, { title: 'Updated intake', is_email_required: false })
  return { id: '61', ...body }
}
fileRequestClient.del = async (path) => {
  assert.equal(path, fileRequestPath)
}

require.cache[clientPath] = {
  exports: {
    fileRequests: fileRequestClient.fileRequests,
    files: {
      get: async (id) => ({ id, name: 'quarterly-report.pdf' })
    },
    comments: {
      get: async (id) => ({
        id,
        message: 'Approved for publishing'
      })
    }
  }
}
