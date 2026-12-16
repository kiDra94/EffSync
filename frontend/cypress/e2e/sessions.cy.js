// #165 (G7): the profile's "Sitzungen" tab. Against the real backend it lists
// the own sessions and marks this browser's; the sign-out of another session
// runs stubbed, so no second login is needed (the login allows 3 a minute)
describe('Sitzungen im Profil (#165)', () => {
  it('listet die eigenen Sitzungen und markiert dieses Gerät', () => {
    cy.loginAs('student');
    cy.intercept('GET', '**/api/auth/sessions').as('sessions');
    // Felix Fuchs is user 7 in the seed
    cy.visit('/profile/7?tab=sessions');

    cy.wait('@sessions').then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      // the browser's cookie marks exactly one session as this one
      expect(response.body.filter((session) => session.current)).to.have.length(1);
    });
    cy.get('[data-tab="sessions"]').should('have.attr', 'aria-selected', 'true');
    cy.contains('.sessions__item', 'Dieses Gerät').find('button').should('not.exist');
    cy.checkA11y('the sessions tab');
  });

  it('meldet ein anderes Gerät nach der Rückfrage ab', () => {
    const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
    const sessions = [
      { id: '4c1e0c52-6f0f-4c35-9d0a-2a4f1f0d1b11', device: 'Firefox · Linux', created_at: '2026-12-10T08:00:00Z', last_used_at: '2026-12-11T09:55:00Z', current: true },
      { id: '9a7f3b10-2c44-4d1e-8f55-0b6c2d9e7a31', device: 'Safari · iOS', created_at: '2026-12-09T07:30:00Z', last_used_at: '2026-12-11T07:00:00Z', current: false },
    ];
    cy.isolateFromBackend();
    cy.intercept('GET', '**/api/auth/sessions', { statusCode: 200, body: sessions }).as('sessions');
    cy.intercept('DELETE', '**/api/auth/sessions/*', { statusCode: 204 }).as('revoke');
    cy.visitAs('/profile/1?tab=sessions', user);
    cy.wait('@sessions');

    cy.get('button[aria-label="Safari · iOS abmelden"]').click();
    cy.get('[role="dialog"]').should('contain.text', 'Safari · iOS').and('contain.text', '15 Minuten');
    cy.checkA11y('the sign-out question');
    cy.get('[role="dialog"]').contains('button', 'Abmelden').click();

    cy.wait('@revoke').its('request.url').should('match', /\/auth\/sessions\/9a7f3b10-2c44-4d1e-8f55-0b6c2d9e7a31$/);
    cy.get('[role="dialog"]').should('not.exist');
    cy.get('.sessions__item').should('have.length', 1);
    cy.contains('[role="status"]', 'Safari · iOS wurde abgemeldet.');
  });
});
