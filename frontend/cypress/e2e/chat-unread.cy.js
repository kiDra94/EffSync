// #160 RT3: unread badges and "Gelesen" against the real backend on the
// seeded database. The admin and Felix (student) have a direct chat in the
// seed; the messages carry a unique text, so a rerun finds its own.
describe('Ungelesene Nachrichten (#160)', () => {
  const API = () => Cypress.env('apiUrl') || 'http://localhost:3001/api';
  const auth = (token) => ({ Authorization: `Bearer ${token}` });

  // an access token for a role; the rotated cookie is kept for cy.loginAs
  const tokenOf = (role) => {
    cy.loginAs(role);
    return cy.request({
      method: 'POST',
      url: `${API()}/auth/refresh`,
      headers: { Origin: new URL(Cypress.config('baseUrl')).origin },
    }).then(({ body }) => cy.getCookie('effsync_rt')
      .then((cookie) => cy.task('saveSessionCookie', { role, value: cookie.value }))
      .then(() => body.token));
  };

  it('keeps a badge over a reload until the room is opened, and shows "Gelesen"', () => {
    const text = `Ungelesen ${Date.now()}`;
    const reply = `Antwort ${Date.now()}`;

    tokenOf('admin').then((admin) => {
      tokenOf('student').then((student) => {
        cy.request({ url: `${API()}/chat-rooms`, headers: auth(student) }).then(({ body }) => {
          const direct = body.find((room) => room.direct_chat_hash
            && room.chat_room_users.some((member) => member.users?.username === 'adminadmin'));
          expect(direct, 'the seed direct chat of Felix and the admin').to.exist;
          // a clean start: the admin has read the room so far
          cy.request({ method: 'POST', url: `${API()}/chat-rooms/${direct.room_id}/read`, headers: auth(admin) });
          cy.request({ method: 'POST', url: `${API()}/chat-rooms/${direct.room_id}/messages`, headers: auth(student), body: { message: text } });
          cy.wrap(direct.room_id).as('roomId');
          cy.wrap(student).as('student');
        });
      });
    });

    cy.loginAs('admin');
    cy.intercept('POST', '**/api/chat-rooms/*/read').as('read');
    cy.visit('/chat');
    const room = () => cy.contains('.room-item', text);
    room().find('.room-item__badge').should('contain', '1');

    // the count comes from the server, so a reload keeps it
    cy.reload();
    room().find('.room-item__badge').should('contain', '1');

    // opening the room reads it
    room().click();
    cy.wait('@read').its('response.statusCode').should('eq', 201);
    room().find('.room-item__badge').should('not.exist');

    // the admin answers; Felix reads it, and the admin sees "Gelesen" live
    cy.get('.chat-input__text').type(`${reply}{enter}`);
    cy.contains('.chat-msg', reply);
    cy.contains('.chat-msg', reply).find('[data-test="seen"]').should('not.exist');
    cy.get('@roomId').then((roomId) => cy.get('@student').then((student) => {
      cy.request({ method: 'POST', url: `${API()}/chat-rooms/${roomId}/read`, headers: auth(student) });
    }));
    cy.contains('.chat-msg', reply).find('[data-test="seen"]').should('have.text', 'Gelesen');
    cy.checkA11y('chat with a read receipt');

    // after a reload: no badge, and the receipt is still there
    cy.visit('/chat');
    cy.contains('.room-item', reply).find('.room-item__badge').should('not.exist');
    cy.contains('.room-item', reply).click();
    cy.contains('.chat-msg', reply).find('[data-test="seen"]').should('exist');
  });
});
