// FA-44 (T46): the e-mail preferences are loaded and saved (FE2: rewritten for
// the session format and routes since #144; stubbed, no backend). #147 FE16
// (decision K16): the profile's E-Mail tab offers the mails the backend sends,
// each saved when it is switched; #161 brought back the comment mails and the
// digest
describe('E-Mail-Einstellungen', () => {
  const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
  let prefs;
  const initial = {
    preference_id: 1, user_id: 1, email_on_deadline: true, email_on_mention: true,
    email_on_comment: false, email_digest: false, digest_frequency: 'daily',
  };
  const switchOf = (label) => cy.contains('.ui-toggle', label).find('[role="switch"]');

  beforeEach(() => {
    // the stub keeps what was saved, so a reload shows it again
    prefs = { ...initial };
    cy.isolateFromBackend();
    cy.intercept('GET', '**/api/email-preferences', (req) => req.reply({ statusCode: 200, body: { data: prefs } })).as('getPreferences');
    cy.intercept('PUT', '**/api/email-preferences', (req) => {
      prefs = { ...prefs, ...req.body };
      req.reply({ statusCode: 200, body: { data: prefs } });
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
  });

  // #161 (F13): comment mails and the digest with its frequency
  it('schaltet Kommentar-Mails und die wöchentliche Zusammenfassung ein, auch nach dem Neuladen', () => {
    cy.visitAs('/profile/1?tab=email', user);
    cy.wait('@getPreferences');
    cy.get('[role="radiogroup"]').should('not.exist');

    switchOf('Kommentare').should('have.attr', 'aria-checked', 'false').click();
    cy.wait('@updatePreferences').its('request.body').should('deep.equal', { email_on_comment: true });
    switchOf('Zusammenfassung').click();
    cy.wait('@updatePreferences').its('request.body').should('deep.equal', { email_digest: true });
    cy.contains('Kommen in der Zusammenfassung');
    cy.contains('[role="radio"]', 'Wöchentlich').click();
    cy.wait('@updatePreferences').its('request.body').should('deep.equal', { digest_frequency: 'weekly' });

    cy.reload();
    cy.wait('@getPreferences');
    switchOf('Kommentare').should('have.attr', 'aria-checked', 'true');
    switchOf('Zusammenfassung').should('have.attr', 'aria-checked', 'true');
    cy.contains('[role="radio"]', 'Wöchentlich').should('have.attr', 'aria-checked', 'true');
  });
});
