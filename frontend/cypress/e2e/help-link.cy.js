// #50 (DOCS_GOALS.md H4): "Hilfe" opens the manual's page for the screen the
// user is on. The help API comes from the docs container, which the Cypress
// setup doesn't run: its answer is stubbed here with the real format.

const PAGES = {
  version: 1,
  pages: [
    { id: 'index', lang: 'de', section: 'start', title: 'EffSync Hilfe', description: 'Start', url: '/help/', appRoutes: [], headings: [] },
    { id: 'en/index', lang: 'en', section: 'start', title: 'EffSync Help', description: 'Start', url: '/help/en/', appRoutes: [], headings: [] },
    { id: 'manual/sign-in', lang: 'de', section: 'manual', title: 'Anmelden', description: 'Anmelden', url: '/help/manual/sign-in', appRoutes: ['Login', 'Register', 'ForgotPassword'], headings: [] },
    { id: 'manual/tasks', lang: 'de', section: 'manual', title: 'Aufgaben', description: 'Aufgaben', url: '/help/manual/tasks', appRoutes: ['TaskList', 'TaskDetail'], headings: [] },
    { id: 'en/manual/tasks', lang: 'en', section: 'manual', title: 'Tasks', description: 'Tasks', url: '/help/en/manual/tasks', appRoutes: ['TaskList', 'TaskDetail'], headings: [] },
  ],
};

describe('Hilfe aus der App (#50)', () => {
  it('öffnet auf der Anmeldeseite die Seite zum Anmelden', () => {
    cy.intercept('GET', '/help/api/v1/pages.json', { body: PAGES }).as('helpApi');
    cy.visit('/login');
    cy.wait('@helpApi');
    cy.get('[data-test="help"]')
      .should('have.attr', 'href', '/help/manual/sign-in')
      .and('have.attr', 'target', '_blank')
      .and('contain.text', 'Hilfe');
  });

  it('öffnet in der oberen Leiste die Seite zur offenen Ansicht', () => {
    cy.intercept('GET', '/help/api/v1/pages.json', { body: PAGES }).as('helpApi');
    cy.loginAs('student');
    cy.visit('/tasks');
    cy.wait('@helpApi');
    cy.get('.topbar__actions [data-test="help"]')
      .should('be.visible')
      .and('have.attr', 'href', '/help/manual/tasks')
      .and('have.attr', 'title', 'Hilfe');
  });

  it('öffnet die Startseite, wenn die Hilfe nicht antwortet', () => {
    cy.intercept('GET', '/help/api/v1/pages.json', { statusCode: 502, body: '' }).as('helpApi');
    cy.visit('/login');
    cy.wait('@helpApi');
    cy.get('[data-test="help"]').should('have.attr', 'href', '/help/');
  });
});
