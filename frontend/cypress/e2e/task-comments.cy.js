// #164 against the real backend on the seeded test database: the member list
// for teachers (G16) and the @ autocomplete of the comments (G15)
describe('Mitglieder und Kommentare (#164)', () => {
  let commentId;

  beforeEach(() => {
    commentId = undefined;
  });

  afterEach(() => {
    cy.cleanUpComment(1, commentId);
  });

  it('zeigt einer Lehrkraft ohne manage_users die Personen für eine neue Aufgabe', () => {
    cy.loginAs('plainTeacher');
    cy.intercept('GET', '**/api/users/for-chat').as('people');
    cy.visit('/tasks');
    cy.get('.tasks__new').click();

    cy.wait('@people').its('response.statusCode').should('eq', 200);
    cy.get('#creation-members option').should('contain.text', 'Felix Fuchs (@ffuchs)');
  });

  it('wählt eine Erwähnung aus der Liste und sendet den Kommentar', () => {
    cy.loginAs('teacher');
    cy.intercept('POST', '**/api/tasks/1/comments').as('postComment');
    cy.visit('/tasks/1');

    // P1: the grade remarks start collapsed, apart from the comments
    cy.get('.remarks-toggle').should('have.attr', 'aria-expanded', 'false');
    cy.get('.comments-hint').should('contain.text', 'benachrichtigt');

    // P2: only the people on "Mathe Test" (creator Anna writes, Felix is assigned)
    cy.get('#task-comment-input').type('Bitte @ff');
    cy.get('#task-comment-mentions [role="option"]').should('have.length', 1).and('contain.text', '@ffuchs');
    cy.checkA11y('the open mention list');
    cy.get('#task-comment-input').type('{enter}').should('have.value', 'Bitte @ffuchs ');
    cy.get('#task-comment-mentions').should('not.exist');

    cy.get('#task-comment-input').type('ansehen');
    cy.contains('.comment-form button', 'Senden').click();
    cy.wait('@postComment').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      commentId = response.body.comment_id;
    });
    cy.contains('.comment-item', 'Bitte @ffuchs ansehen').find('.mention').should('have.text', '@ffuchs');
  });
});
