// FA-42/FA-43 (T44, T45): notifications from the server, filtered, marked as
// read and deleted (FE2: rewritten; stubbed, no backend). #147 FE16: the
// profile's tab in the new design, filtered by the types the backend sends
describe('Benachrichtigungen', () => {
  const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
  const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const notifications = [
    { notification_id: 1, type: 'task_status_changed', text: 'Die Aufgabe "Test" wurde aktualisiert', is_read: false, created_at: hoursAgo(1) },
    { notification_id: 2, type: 'mention', text: 'Du wurdest in einem Kommentar erwähnt', is_read: false, created_at: hoursAgo(2) },
    { notification_id: 3, type: 'task_deadline', text: 'Aufgabe ist bald fällig', is_read: false, created_at: hoursAgo(24) },
    { notification_id: 4, type: 'info', text: 'System wurde aktualisiert', is_read: true, created_at: hoursAgo(48) },
  ];

  const openTab = (list = notifications) => {
    cy.intercept('GET', '**/api/notifications/unread-count', { statusCode: 200, body: { unread_count: list.filter((n) => !n.is_read).length } });
    cy.intercept('GET', /\/api\/notifications(\?.*)?$/, { statusCode: 200, body: { data: list, meta: { total: list.length, page: 1, limit: 50, totalPages: 1 } } }).as('getNotifications');
    cy.visitAs('/profile/1?tab=notifications', user);
    cy.wait('@getNotifications');
  };
  const filter = (label) => cy.contains('.notifications__filters button', label);

  beforeEach(() => cy.isolateFromBackend());

  it('zeigt alle Benachrichtigungen mit Ungelesen-Zähler', () => {
    openTab();
    cy.get('.notification-row').should('have.length', 4);
    cy.get('.notification-row.unread').should('have.length', 3);
    cy.get('[data-tab="notifications"] .ui-tabs__count').should('have.text', '3');
  });

  it('filtert nach Bereich', () => {
    openTab();
    filter('Fristen').click();
    cy.get('.notification-row').should('have.length', 1).and('contain', 'bald fällig');
    filter('Aufgaben').click();
    cy.get('.notification-row').should('have.length', 2).and('contain', 'erwähnt');
    filter('Ungelesen').click();
    cy.get('.notification-row').should('have.length', 3);
    filter('Alle').click();
    cy.get('.notification-row').should('have.length', 4);
  });

  it('markiert eine Benachrichtigung beim Klick als gelesen', () => {
    openTab();
    cy.intercept('PATCH', '**/api/notifications/4/read', { statusCode: 200, body: { ...notifications[3], is_read: true } }).as('markRead');
    cy.intercept('PATCH', '**/api/notifications/1/read', { statusCode: 200, body: { ...notifications[0], is_read: true } }).as('markRead1');
    // "info" is about nothing in particular: the page stays
    cy.get('.notification-row').last().find('.notification-row__open').click();
    cy.wait('@markRead');
    cy.get('.notification-row.unread').first().find('.notification-row__open').click();
    cy.wait('@markRead1');
    cy.location('pathname').should('eq', '/tasks');
  });

  it('markiert alle als gelesen', () => {
    openTab();
    cy.intercept('PATCH', '**/api/notifications/mark-all-read', { statusCode: 200, body: {} }).as('markAll');
    cy.contains('button', 'Alle als gelesen markieren').click();
    cy.wait('@markAll');
    cy.get('.notification-row.unread').should('have.length', 0);
  });

  it('löscht eine Benachrichtigung', () => {
    openTab();
    cy.intercept('DELETE', '**/api/notifications/1', { statusCode: 200, body: {} }).as('delete');
    cy.get('.notification-row').first().find('.notification-row__delete').click();
    cy.wait('@delete');
    cy.get('.notification-row').should('have.length', 3);
  });

  it('zeigt einen leeren Zustand ohne Benachrichtigungen', () => {
    openTab([]);
    cy.get('.ui-empty').should('be.visible').and('contain', 'Keine Benachrichtigungen');
  });
});
