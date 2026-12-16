import { describe, it, expect } from 'vitest'
import { mentionAt, matchPeople, insertMention, mentionablePeople } from './useMentions'

const anna = { user_id: 2, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin' }
const felix = { user_id: 4, username: 'ffuchs', firstname: 'Felix', lastname: 'Fuchs' }
const lukas = { user_id: 5, username: 'lgruber', firstname: 'Lukas', lastname: 'Gruber' }

// #164 G15 (P2): the @ autocomplete of the comment box
describe('useMentions', () => {
  describe('mentionAt', () => {
    it('finds the @word at the caret', () => {
      expect(mentionAt('@', 1)).toEqual({ start: 0, query: '' })
      expect(mentionAt('Danke @fe', 9)).toEqual({ start: 6, query: 'fe' })
      expect(mentionAt('(@an', 4)).toEqual({ start: 1, query: 'an' })
    })

    it('starts no mention inside a word or after the word ended', () => {
      expect(mentionAt('mail@htl', 8)).toBeNull()
      expect(mentionAt('@anna ', 6)).toBeNull()
      expect(mentionAt('Hallo', 5)).toBeNull()
      expect(mentionAt('@@a', 3)).toBeNull()
    })

    it('looks only before the caret', () => {
      expect(mentionAt('@an und mehr', 3)).toEqual({ start: 0, query: 'an' })
    })
  })

  describe('matchPeople', () => {
    it('matches the start of the username, first or last name, any case', () => {
      const people = [anna, felix, lukas]
      expect(matchPeople(people, '')).toEqual(people)
      expect(matchPeople(people, 'F')).toEqual([felix])
      expect(matchPeople(people, 'gru')).toEqual([lukas])
      expect(matchPeople(people, 'ale')).toEqual([anna])
      expect(matchPeople(people, 'x')).toEqual([])
    })

    it('shows at most 8', () => {
      const many = Array.from({ length: 12 }, (_, i) => ({ ...felix, user_id: i, username: `f${i}` }))
      expect(matchPeople(many, 'f')).toHaveLength(8)
    })
  })

  describe('insertMention', () => {
    it('puts "@username " in place of the @word and moves the caret behind it', () => {
      expect(insertMention('Danke @fe', { start: 6 }, 9, 'ffuchs')).toEqual({ text: 'Danke @ffuchs ', caret: 14 })
    })

    it('keeps the text after the caret and drops the rest of the word', () => {
      expect(insertMention('@fe und', { start: 0 }, 2, 'ffuchs')).toEqual({ text: '@ffuchs und', caret: 8 })
      expect(insertMention('@f text', { start: 0 }, 2, 'ffuchs')).toEqual({ text: '@ffuchs text', caret: 8 })
    })
  })

  describe('mentionablePeople', () => {
    it('gives the people on the task once each, without the writer', () => {
      const members = [
        { user_id: 2, role: 'creator', user: anna },
        { user_id: 4, role: 'assigned', user: felix },
        { user_id: 4, role: 'member', user: felix },
        { user_id: 5, role: 'member', users: lukas },
      ]
      expect(mentionablePeople(members, 2).map((p) => p.username)).toEqual(['ffuchs', 'lgruber'])
    })

    it('leaves out usernames the backend could not mention (D3)', () => {
      const google = { user_id: 9, username: 'max.mustermann@gmail.com', firstname: 'Max', lastname: 'M' }
      expect(mentionablePeople([{ user_id: 9, user: google }, { user_id: 4, user: felix }], 2)).toEqual([felix])
      expect(mentionablePeople(undefined, 2)).toEqual([])
    })
  })
})
