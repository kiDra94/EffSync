import { describe, it, expect } from 'vitest'
import { personLabel } from './people'

describe('personLabel (#164)', () => {
  it('names the person with their username', () => {
    expect(personLabel({ firstname: 'Peter', lastname: 'Schmidt', username: 'pschmidt' })).toBe('Peter Schmidt (@pschmidt)')
  })

  it('gives the name alone without a username', () => {
    expect(personLabel({ firstname: 'Peter', lastname: 'Schmidt' })).toBe('Peter Schmidt')
    expect(personLabel(null)).toBe('')
  })
})
