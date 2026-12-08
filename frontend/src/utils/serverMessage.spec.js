import { serverMessage } from './serverMessage'

describe('serverMessage', () => {
  it('joins a list, keeps a text and gives null without one', () => {
    expect(serverMessage({ response: { data: { message: ['A.', 'B.'] } } })).toBe('A. B.')
    expect(serverMessage({ response: { data: { message: 'Nein.' } } })).toBe('Nein.')
    expect(serverMessage({ response: { data: {} } })).toBeNull()
    expect(serverMessage(new Error('offline'))).toBeNull()
    expect(serverMessage({ response: { data: { message: [] } } })).toBeNull()
  })

  it('turns a message key or a server text into the text to show', async () => {
    const { messageText } = await import('./serverMessage')
    const t = (key) => `T:${key}`
    expect(messageText({ key: 'auth.error.generic' }, t)).toBe('T:auth.error.generic')
    expect(messageText({ text: 'Vom Server.' }, t)).toBe('Vom Server.')
    expect(messageText(null, t)).toBe('')
  })
})
