const client = require('../src/lib/client')
const allowlist = require('../src/collaboration-allowlist')

jest.mock('../src/lib/client', () => ({
  collaborationAllowlist: {
    getAllowlistedDomain: jest.fn(),
    addDomain: jest.fn(),
    removeDomain: jest.fn(),
    getExemption: jest.fn(),
    addExemption: jest.fn(),
    removeExemption: jest.fn()
  }
}))

const domain = { id: '42', domain: 'example.com', direction: 'both' }
const exemption = { id: '17', user: { id: '5' } }

beforeEach(() => jest.resetAllMocks())

test.each([
  ['get', domain.id, 'getAllowlistedDomain', domain],
  ['get-exemption', exemption.id, 'getExemption', exemption],
  ['add-exemption', exemption.user.id, 'addExemption', exemption]
])('dispatches %s to the right Box allowlist operation', async (command, id, method, response) => {
  client.collaborationAllowlist[method].mockResolvedValue(response)

  await expect(allowlist(id, {}, { _name: command })).resolves.toEqual(response)
  expect(client.collaborationAllowlist[method]).toHaveBeenCalledWith(id)
})

test('adds a domain with the requested collaboration direction', async () => {
  client.collaborationAllowlist.addDomain.mockResolvedValue(domain)

  await expect(allowlist('example.com', { direction: 'both' }, { _name: 'add' })).resolves.toEqual(domain)
  expect(client.collaborationAllowlist.addDomain).toHaveBeenCalledWith('example.com', 'both')
})

test.each([
  ['remove', domain.id, 'removeDomain', 'Domain removed'],
  ['remove-exemption', exemption.id, 'removeExemption', 'Exemption removed']
])('dispatches %s with the requested ID and confirms removal', async (command, id, method, message) => {
  client.collaborationAllowlist[method].mockResolvedValue(undefined)

  await expect(allowlist(id, {}, { _name: command })).resolves.toBe(message)
  expect(client.collaborationAllowlist[method]).toHaveBeenCalledWith(id)
})
