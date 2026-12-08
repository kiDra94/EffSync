import { withoutKeys } from './withoutKeys'

describe('withoutKeys', () => {
  it('copies the object without the given keys and leaves it unchanged', () => {
    const query = { new: '1', status: 'TODO', error: 'google' }
    expect(withoutKeys(query, 'new', 'error')).toEqual({ status: 'TODO' })
    expect(query).toEqual({ new: '1', status: 'TODO', error: 'google' })
    expect(withoutKeys(undefined, 'x')).toEqual({})
  })
})
