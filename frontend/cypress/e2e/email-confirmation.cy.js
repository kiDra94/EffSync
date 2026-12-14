// #174 SR10 (L3, decision S8): registration answers the same for a free and
// a taken e-mail and asks to check the inbox; the mail's link confirms the
// address, and the login explains an unconfirmed account. The backend is
// stubbed: its side is in backend/test/security-registration.e2e-spec.ts
describe('E-mail confirmation', () => {
  beforeEach(() => {
    cy.isolateFromBackend();
  });

  it('registers and asks to check the inbox', () => {
    cy.intercept('POST', '**/api/auth/register', {
      statusCode: 202,
      body: { message: 'Fast geschafft' },
    }).as('register');

    cy.visit('/register');
    cy.get('[name="firstname"]').type('Mia');
    cy.get('[name="lastname"]').type('Berger');
    cy.get('[name="username"]').type('mberger1');
    cy.get('[name="email"]').type('mia@schule.at');
    cy.get('[name="password"]').type('geheim123');
    cy.get('[name="confirm"]').type('geheim123');
    cy.contains('button', 'Konto erstellen').click();

    cy.wait('@register').its('request.body').should('include', { email: 'mia@schule.at' });
    cy.contains('h1', 'Postfach prüfen');
    cy.contains('mia@schule.at');
    cy.location('pathname').should('eq', '/register');
  });

  it('confirms with the link and keeps the token out of the address bar', () => {
    cy.intercept('POST', '**/api/auth/verify-email', { statusCode: 204 }).as('verify');

    cy.visit('/verify-email#token=verify.jwt');

    cy.wait('@verify').its('request.body').should('deep.equal', { token: 'verify.jwt' });
    cy.contains('Deine E-Mail-Adresse ist bestätigt.');
    cy.location('hash').should('eq', '');
  });

  it('explains an expired link', () => {
    cy.intercept('POST', '**/api/auth/verify-email', { statusCode: 401, body: {} });

    cy.visit('/verify-email#token=old.jwt');

    cy.contains('Der Link ist ungültig oder abgelaufen.');
  });

  it('tells an unconfirmed account at the login why it may not sign in', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 403,
      body: { statusCode: 403, error: 'EMAIL_NOT_VERIFIED', message: 'x' },
    });

    cy.visit('/login');
    cy.get('input').first().type('mberger1');
    cy.get('input[type="password"]').type('geheim123');
    cy.get('form').submit();

    cy.contains('Bitte bestätige zuerst deine E-Mail-Adresse.');
    cy.location('pathname').should('eq', '/login');
  });
});
