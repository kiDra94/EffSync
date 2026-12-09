// #156 LE3: the lesson editor against the real backend on the seeded database.
// "Semester 2020WS" has no lessons in the seed; the spec adds one, changes its
// room and deletes it, and removes what it created even when a step fails.
describe('Stunden bearbeiten (#156)', () => {
  const API = () => Cypress.env('apiUrl') || 'http://localhost:3001/api';
  const created = [];

  beforeEach(() => {
    cy.loginAs('admin');
    cy.intercept('POST', '**/api/lesson-slots').as('addLesson');
    cy.intercept('PATCH', '**/api/lesson-slots/*').as('changeLesson');
    cy.intercept('DELETE', '**/api/lesson-slots/*').as('deleteLesson');
    cy.visit('/schedules');
    cy.contains('.schedule-card__open', 'Semester 2020WS').click();
  });

  // a lesson left by a failed run would block the next one (409)
  afterEach(() => {
    if (!created.length) return;
    cy.request({
      method: 'POST',
      url: `${API()}/auth/refresh`,
      headers: { Origin: new URL(Cypress.config('baseUrl')).origin },
    }).then(({ body }) => {
      while (created.length) {
        cy.request({
          method: 'DELETE',
          url: `${API()}/lesson-slots/${created.pop()}`,
          headers: { Authorization: `Bearer ${body.token}` },
          failOnStatusCode: false,
        });
      }
    });
  });

  it('adds a lesson, changes its room and deletes it', () => {
    cy.get('.ui-empty').should('contain', 'Stunden bearbeiten');
    cy.get('.ui-empty [data-test="edit-lessons"]').click();

    // add: Monday's first lesson, prefilled 08:00–08:50
    cy.get('[data-test="add-lesson"]').first().click();
    cy.get('#lesson-start').should('have.value', '08:00');
    cy.get('#lesson-end').should('have.value', '08:50');
    cy.get('#lesson-subject').select('POS · Programmieren');
    cy.get('#lesson-room').select('EDV 1');
    cy.checkA11y('lesson dialog');
    cy.get('#lesson-form').submit();
    cy.wait('@addLesson').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      created.push(response.body.slot_id);
    });
    cy.get('[role="dialog"]').should('not.exist');
    cy.get('.week-grid__day').first().find('.week-grid__lesson')
      .should('contain', 'POS').and('contain', 'EDV 1').and('contain', '08:00');

    // an overlap is refused in the form
    cy.get('[data-test="add-lesson"]').first().click();
    cy.get('#lesson-number').clear().type('5');
    cy.get('#lesson-start').type('08:30');
    cy.get('#lesson-end').type('09:20');
    cy.get('#lesson-form').submit();
    cy.get('[role="dialog"]').should('contain', 'Überschneidet sich mit der 1. Stunde (08:00–08:50).');
    cy.get('[role="dialog"]').contains('button', 'Abbrechen').click();

    // change: only the room is sent
    cy.get('.week-grid__lesson button').first().click();
    cy.get('#lesson-room').select('EDV 2');
    cy.get('#lesson-form').submit();
    // (LE3 review: the room's id comes from the seed, so only the key is checked)
    cy.wait('@changeLesson').its('request.body').should((body) => expect(Object.keys(body)).to.deep.equal(['room_id']));
    cy.get('.week-grid__lesson').first().should('contain', 'EDV 2');

    // delete after one question
    cy.get('.week-grid__lesson button').first().click();
    cy.get('[data-test="delete-lesson"]').click();
    cy.get('[data-test="confirm-delete-lesson"]').click();
    cy.wait('@deleteLesson').its('response.statusCode').should('eq', 200);
    created.pop();
    cy.get('.week-grid__lesson').should('not.exist');
  });
});
