// #149 CK3: nothing of the sign-in is kept in the browser's storage. The
// session survives a reload through the httpOnly refresh cookie and ends at
// logout; the language before login is the readable cookie effsync_lang.
// Against the real backend on the seeded test database. Its logout ends the
// teacher's saved session, so a later cy.loginAs('teacher') signs in again.
const storageIsEmpty = () =>
  cy.window().then((win) => {
    expect(win.localStorage.length, 'localStorage entries').to.eq(0);
    expect(win.sessionStorage.length, 'sessionStorage entries').to.eq(0);
  });

describe('Sitzung ohne Browser-Speicher (#149)', () => {
  it('bleibt nach einem Reload angemeldet, meldet sich ab und speichert nichts im Browser', () => {
    cy.loginAs('teacher');
    cy.visit('/dashboard');
    cy.get('h1').should('be.visible');
    storageIsEmpty();
    // the refresh cookie is httpOnly: no script in the page can read it
    cy.getCookie('effsync_rt').should('have.property', 'httpOnly', true);

    cy.reload();
    cy.location('pathname').should('eq', '/dashboard');
    cy.get('h1').should('be.visible');
    storageIsEmpty();

    // log out through the account menu
    cy.get('.account__btn').click();
    cy.contains('button', 'Abmelden').click();
    cy.location('pathname').should('eq', '/login');
    cy.getCookie('effsync_rt').should('be.null');
    storageIsEmpty();

    // the session is over: a reload stays on the login page
    cy.reload();
    cy.location('pathname').should('eq', '/login');
    cy.get('input[autocomplete="username"]').should('be.visible');
    storageIsEmpty();
  });

  it('merkt sich die Sprache vor dem Login im Cookie effsync_lang', () => {
    cy.visit('/login');
    cy.contains('[role="radio"]', 'English').click();
    cy.getCookie('effsync_lang').should('have.property', 'value', 'en');

    cy.reload();
    cy.get('html').should('have.attr', 'lang', 'en');
    storageIsEmpty();
  });
});
