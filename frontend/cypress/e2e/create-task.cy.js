// UC-10 against the real backend on the seeded test database (FE2)
describe('Aufgabe erstellen (UC-10)', () => {
  let newTaskId;

  beforeEach(() => {
    newTaskId = undefined;
    // the session shared with the other specs (the login allows 3 a minute)
    cy.loginAs('teacher');
    cy.intercept('POST', '**/api/tasks').as('postTask');
    cy.visit('/tasks');
  });

  afterEach(() => {
    cy.cleanUpTask(newTaskId);
  });

  it('legt eine Aufgabe an und zeigt sie auf dem Board', () => {
    // #147 FE8: the button in the page header (the sidebar has one too)
    cy.get('.tasks__new').click();

    cy.get('input[id="title"]').type('E2E Proof Task');
    cy.get('textarea[id="description"]').type('Cypress test task');
    cy.get('select[id="priority_id"]').select('2');

    // #147 FE10 (decision K5): date and time are two fields, in local time
    const future = new Date();
    future.setDate(future.getDate() + 7);
    const two = (n) => String(n).padStart(2, '0');
    cy.get('input[id="deadline"]').type(`${future.getFullYear()}-${two(future.getMonth() + 1)}-${two(future.getDate())}`);
    cy.get('.deadline-field input[type="time"]').type('10:00');
    // P3: the hint says how much time is left (in the user's language)
    cy.get('.deadline-field__hint').should('not.have.class', 'is-past').invoke('text').should('match', /\d/);

    cy.get('[data-test="submit"]').click();

    cy.wait('@postTask').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      newTaskId = response.body.task_id ?? response.body.id;
    });
    cy.get('[role="dialog"]').should('not.exist');
    // the new task is a card in the board's first column, Offen
    cy.contains('[data-status="TODO"] .tcard', 'E2E Proof Task').scrollIntoView().should('be.visible');
  });
});
