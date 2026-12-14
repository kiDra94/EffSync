// The registration form explains in its own words what is wrong with a field.
// Before, only the browser's validation bubble did, and the password
// manager's pop-up could cover it, so a click on "Konto erstellen" seemed to
// do nothing (a five-letter username in the manual check of #174).
describe('Registration form feedback', () => {
  beforeEach(() => {
    cy.isolateFromBackend();
    cy.intercept('POST', '**/api/auth/register', {
      statusCode: 202,
      body: { message: 'Fast geschafft' },
    }).as('register');
    cy.visit('/register');
  });

  const fill = (fields) => {
    for (const [name, value] of Object.entries(fields)) {
      cy.get(`[name="${name}"]`).clear();
      if (value) cy.get(`[name="${name}"]`).type(value);
    }
  };
  const valid = {
    firstname: 'Drazen',
    lastname: 'Plavsic',
    username: 'kiDra94',
    email: 'drazen@schule.at',
    password: 'password123',
    confirm: 'password123',
  };
  const submit = () => cy.contains('button', 'Konto erstellen').click();
  const nothingSent = () => cy.get('@register.all').should('have.length', 0);

  it('says the username is too short and sends nothing', () => {
    fill({ ...valid, username: 'kiDra' });
    submit();

    cy.get('[name="username"]').should('have.attr', 'aria-invalid', 'true').and('have.focus');
    cy.contains('[role="alert"]', 'Der Benutzername ist zu kurz: mindestens 7 Zeichen.').should('be.visible');
    nothingSent();
  });

  it('says the username is too long instead of cutting it off', () => {
    const long = 'a'.repeat(33);
    fill({ ...valid, username: long });
    cy.get('[name="username"]').should('have.value', long);
    submit();

    cy.contains('[role="alert"]', 'Der Benutzername ist zu lang: höchstens 32 Zeichen.').should('be.visible');
    nothingSent();
  });

  it('names every field that is wrong at once', () => {
    fill({ firstname: 'Al', lastname: 'Bo', username: 'abc', email: 'kein-at', password: 'kurz', confirm: 'anders' });
    submit();

    cy.contains('Der Vorname ist zu kurz: mindestens 3 Zeichen.');
    cy.contains('Der Nachname ist zu kurz: mindestens 3 Zeichen.');
    cy.contains('Der Benutzername ist zu kurz: mindestens 7 Zeichen.');
    cy.contains('Gib eine gültige E-Mail-Adresse ein.');
    cy.contains('Das Passwort ist zu kurz: mindestens 7 Zeichen.');
    cy.contains('Die Passwörter stimmen nicht überein.');
    cy.get('[name="firstname"]').should('have.focus');
    nothingSent();
  });

  it('clears the message once the field is fixed, and then registers', () => {
    fill({ ...valid, username: 'kiDra' });
    submit();
    cy.contains('Der Benutzername ist zu kurz');

    cy.get('[name="username"]').type('94');
    cy.contains('Der Benutzername ist zu kurz').should('not.exist');
    cy.get('[name="username"]').should('not.have.attr', 'aria-invalid');
    submit();

    cy.wait('@register').its('request.body').should('include', { username: 'kiDra94' });
    cy.contains('h1', 'Postfach prüfen');
  });
});
