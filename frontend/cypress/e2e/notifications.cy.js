// FA-42/FA-43 (T44, T45): notifications from the server, filtered, marked as
// read and deleted (FE2: rewritten; the old spec read them from localStorage,
// which the app no longer does since #144; stubbed, no backend)
describe('Benachrichtigungen', () => {
  const user = { user_id: 1, id: 1, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin', role: 'teacher' };
  const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const notifications = [
    { notification_id: 1, type: 'change', text: 'Die Aufgabe "Test" wurde aktualisiert', is_read: false, created_at: hoursAgo(1) },
    { notification_id: 2, type: 'comment', text: 'Du hast einen neuen Kommentar erhalten', is_read: false, created_at: hoursAgo(2) },
    { notification_id: 3, type: 'urgency', text: 'Aufgabe ist bald fällig', is_read: false, created_at: hoursAgo(24) },
    { notification_id: 4, type: 'info', text: 'System wurde aktualisiert', is_read: true, created_at: hoursAgo(48) },
  ];

  const openTab = (list = notifications) => {
    cy.intercept('GET', '**/api/notifications/unread-count', { statusCode: 200, body: { unread_count: list.filter((n) => !n.is_read).length } });
    cy.intercept('GET', /\/api\/notifications(\?.*)?$/, { statusCode: 200, body: { data: list, meta: { total: list.length, page: 1, limit: 50, totalPages: 1 } } }).as('getNotifications');
    cy.visitAs('/profile/1?tab=notifications', user);
    cy.wait('@getNotifications');
  };

  beforeEach(() => cy.isolateFromBackend());

  it('zeigt alle Benachrichtigungen mit Ungelesen-Zähler', () => {
    openTab();
    cy.get('.notification-row').should('have.length', 4);
    cy.get('.notification-row.unread').should('have.length', 3);
    cy.get('.tab-badge').should('have.text', '3');
  });

  it('filtert nach Typ', () => {
    openTab();
    cy.contains('button.filter-tab', 'Änderungen').click();
    cy.get('.notification-row').should('have.length', 1).and('contain', 'aktualisiert');
    cy.contains('button.filter-tab', 'Kommentare').click();
    cy.get('.notification-row').should('have.length', 1).and('contain', 'Kommentar');
    cy.contains('button.filter-tab', 'Alle').click();
    cy.get('.notification-row').should('have.length', 4);
  });

  it('markiert eine Benachrichtigung beim Klick als gelesen', () => {
    openTab();
    cy.intercept('PATCH', '**/api/notifications/1/read', { statusCode: 200, body: { ...notifications[0], is_read: true } }).as('markRead');
    cy.get('.notification-row.unread').first().find('.notification-row-content').click();
    cy.wait('@markRead');
    cy.get('.notification-row.unread').should('have.length', 2);
    cy.get('.tab-badge').should('have.text', '2');
  });

  it('markiert alle als gelesen', () => {
    openTab();
    cy.intercept('PATCH', '**/api/notifications/mark-all-read', { statusCode: 200, body: {} }).as('markAll');
    cy.contains('button', 'Alle lesen').click();
    cy.wait('@markAll');
    cy.get('.notification-row.unread').should('have.length', 0);
  });

  it('löscht eine Benachrichtigung', () => {
    openTab();
    cy.intercept('DELETE', '**/api/notifications/1', { statusCode: 200, body: {} }).as('delete');
    cy.get('.notification-row').first().find('.notification-row-close').click();
    cy.wait('@delete');
    cy.get('.notification-row').should('have.length', 3);
  });

  it('zeigt einen leeren Zustand ohne Benachrichtigungen', () => {
    openTab([]);
    cy.get('.empty-state').should('be.visible').and('contain', 'Keine Benachrichtigungen');
  });
});
