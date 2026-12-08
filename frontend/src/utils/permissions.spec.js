import { describe, it, expect } from 'vitest'
import { permissionLabel } from './permissions'

describe('permissionLabel', () => {
  it('is the description, else the technical name', () => {
    expect(permissionLabel({ name: 'manage_users', description: 'Benutzer verwalten' })).toBe('Benutzer verwalten')
    expect(permissionLabel({ name: 'manage_users', description: null })).toBe('manage_users')
    expect(permissionLabel(undefined)).toBe('')
  })
})
