import { initials } from './initials'

// FE3 review: one rule for initials everywhere
describe('initials', () => {
  it('takes the first letters of first and last name, upper case', () => {
    expect(initials('felix', 'Fuchs')).toBe('FF')
  })

  it('works with one part missing and shows ? with none', () => {
    expect(initials('Anna', '')).toBe('A')
    expect(initials(null, 'Lehrerin')).toBe('L')
    expect(initials(undefined, undefined)).toBe('?')
  })
})
