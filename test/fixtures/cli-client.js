const attempt = Number(process.env.BOX_CLI_DEMO_ATTEMPT || 0)
const clientPath = require.resolve('../../src/lib/client')

require.cache[clientPath] = {
  exports: {
    files: {
      get: async (id) => {
        if (attempt % 3 === 1) {
          throw new Error('ETIMEDOUT: waiting for file metadata from the Box API')
        }
        return { id, name: 'quarterly-report.pdf' }
      }
    },
    comments: {
      get: async (id) => ({
        id,
        message: attempt % 5 === 1 ? 'Waiting for review' : 'Approved for publishing'
      })
    }
  }
}
