// The user's check (2026-12-15): in the audit log's filter "Aktion", "Von" and
// "Bis" stand on different heights, because only "Aktion" has a hint under its
// input. Label, input and hint now share rows (subgrid); the inputs and the
// button line up on a wide screen and stack on a phone.
const top = ($el) => Math.round($el[0].getBoundingClientRect().top);
const left = ($el) => Math.round($el[0].getBoundingClientRect().left);
const middle = ($el) => {
  const box = $el[0].getBoundingClientRect();
  return Math.round(box.top + box.height / 2);
};

describe('Audit-Log-Filter', () => {
  beforeEach(() => {
    cy.loginAs('admin');
  });

  it('zeigt Aktion, Von, Bis und Filtern in einer Reihe', () => {
    cy.viewport(1280, 800);
    cy.visit('/admin/audit-log');
    cy.get('#audit-action').then(($action) => {
      cy.get('#audit-from').should(($from) => expect(top($from)).to.equal(top($action)));
      cy.get('#audit-to').should(($to) => expect(top($to)).to.equal(top($action)));
      cy.get('.audit__filter button[type="submit"]')
        .should(($button) => expect(Math.abs(middle($button) - middle($action))).to.be.at.most(1));
    });
    // and in this order, the button last (it once jumped to the front)
    cy.get('.audit__filter').should(($form) => {
      const x = ['#audit-action', '#audit-from', '#audit-to', 'button[type="submit"]'].map((selector) => left($form.find(selector)));
      expect(x).to.deep.equal([...x].sort((a, b) => a - b));
    });
    cy.get('label[for="audit-from"]').then(($from) => {
      cy.get('label[for="audit-action"]').should(($action) => expect(top($action)).to.equal(top($from)));
    });
  });

  it('stapelt die Felder auf dem Handy', () => {
    cy.viewport(375, 800);
    cy.visit('/admin/audit-log');
    cy.get('#audit-action').then(($action) => {
      cy.get('#audit-from').should(($from) => expect(top($from)).to.be.greaterThan(top($action)));
    });
    cy.get('#audit-from').then(($from) => {
      cy.get('#audit-to').should(($to) => expect(top($to)).to.be.greaterThan(top($from)));
    });
  });
});
