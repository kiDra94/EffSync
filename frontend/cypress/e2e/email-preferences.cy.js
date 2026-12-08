// FA-44 (T46): the e-mail preferences are loaded and saved (FE2: rewritten for
// the session format and routes since #144; stubbed, no backend). #147 FE16
// (decision K16): the profile's E-Mail tab offers the two mails the backend
// sends, each saved when it is switched
describe('E-Mail-Einstellungen', () => {
  const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
  const prefs = {
    preference_id: 1, user_id: 1, email_on_deadline: true, email_on_mention: true,
    email_on_comment: false, email_digest: false, digest_frequency: 'daily',
  };
  const switchOf = (label) => cy.contains('.ui-toggle', label).find('[role="switch"]');

  beforeEach(() => {
    cy.isolateFromBackend();
    cy.intercept('GET', '**/api/email-preferences', { statusCode: 200, body: { data: prefs } }).as('getPreferences');
    cy.intercept('PUT', '**/api/email-preferences', (req) => {
      req.reply({ statusCode: 200, body: { data: { ...prefs, ...req.body } } });
    }).as('updatePreferences');
  });

  it('lädt die Einstellungen und speichert einen Schalter sofort', () => {
    cy.visitAs('/profile/1?tab=email', user);
    cy.wait('@getPreferences');

    switchOf('Fristen').should('have.attr', 'aria-checked', 'true');
    switchOf('Erwähnungen').should('have.attr', 'aria-checked', 'true').click();

    cy.wait('@updatePreferences').its('request.body').should('deep.equal', { email_on_mention: false });
    switchOf('Erwähnungen').should('have.attr', 'aria-checked', 'false');
    cy.contains('[role="status"]', 'Gespeichert.');
    cy.contains('Zusammenfassung').should('not.exist');
  });
});
