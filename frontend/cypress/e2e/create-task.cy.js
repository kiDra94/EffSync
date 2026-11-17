// UC-10 against the real backend on the seeded test database (FE2)
describe('Aufgabe erstellen (UC-10)', () => {
  let newTaskId;

  beforeEach(() => {
    newTaskId = undefined;
    cy.login('teacher');
    cy.intercept('POST', '**/api/tasks').as('postTask');
    cy.visit('/tasks');
  });

  afterEach(() => {
    cy.cleanUpTask(newTaskId);
  });

  it('legt eine Aufgabe an und zeigt sie in der Liste', () => {
    cy.contains('button', 'Neue Aufgabe').click();

    cy.get('input[id="title"]').type('E2E Proof Task');
    cy.get('textarea[id="description"]').type('Cypress test task');
    cy.get('select[id="priority_id"]').select('2');

    const future = new Date();
    future.setDate(future.getDate() + 7);
    cy.get('input[id="deadline"]').type(future.toISOString().slice(0, 16));

    cy.contains('button', 'Erstellen').click();

    cy.wait('@postTask').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      newTaskId = response.body.task_id ?? response.body.id;
    });
    cy.get('.modal-overlay').should('not.exist');
    cy.contains('.task-card', 'E2E Proof Task').scrollIntoView().should('be.visible');
  });
});
