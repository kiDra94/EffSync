// FA-44 (T46): the e-mail preferences are loaded and saved (FE2: rewritten for
// the session format and routes since #144; stubbed, no backend)
describe('E-Mail-Einstellungen', () => {
  const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
  const prefs = {
    preference_id: 1, user_id: 1, email_on_deadline: true, email_on_mention: true,
    email_on_comment: false, email_digest: false, digest_frequency: 'daily',
  };

  beforeEach(() => {
    cy.isolateFromBackend();
    cy.intercept('GET', '**/api/email-preferences', { statusCode: 200, body: { data: prefs } }).as('getPreferences');
    cy.intercept('PUT', '**/api/email-preferences', (req) => {
      req.reply({ statusCode: 200, body: { data: { ...prefs, ...req.body } } });
    }).as('updatePreferences');
  });

  it('lädt die Einstellungen und speichert eine Änderung', () => {
    cy.visitAs('/profile/1?tab=security', user);
    cy.wait('@getPreferences');

    cy.contains('label', 'E-Mail bei neuen Kommentaren').find('input[type="checkbox"]').should('not.be.checked').check();
    cy.contains('label', 'Tägliche E-Mail-Zusammenfassung').find('input[type="checkbox"]').check();
    cy.get('#digest_frequency').select('weekly');
    cy.get('.email-preferences-form').parent().contains('button', /speichern/i).click();

    cy.wait('@updatePreferences').its('request.body').should((body) => {
      expect(body.email_on_comment).to.eq(true);
      expect(body.email_digest).to.eq(true);
      expect(body.digest_frequency).to.eq('weekly');
    });
  });
});
