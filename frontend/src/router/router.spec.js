import { describe, it, expect } from 'vitest';
import router from './index';

// Guards deletions of unused code (GOALS.md M5): every route must still
// resolve to an existing component.
describe('router', () => {
  const records = router.getRoutes().filter((route) => route.components?.default);

  it.each(records.map((route) => [route.path, route]))('%s resolves its component', async (_path, route) => {
    const component = route.components.default;
    const resolved = typeof component === 'function' ? (await component()).default : component;

    expect(resolved).toBeTruthy();
  });

  // #147 FE9 (decision Q10): the task detail is a child of the task list, the board stays behind it
  it('opens a task at /tasks/:id inside the task list', () => {
    const resolved = router.resolve({ name: 'TaskDetail', params: { id: 12 } })
    expect(resolved.path).toBe('/tasks/12')
    expect(resolved.matched.map((record) => record.name)).toContain('TaskList')
  });

  it('finds the routes', () => {
    expect(records.length).toBeGreaterThan(0);
  });

  // M27: the grades view (UC-13) and the audit log (UC-32) are routed
  it.each([
    ['Grades', '/grades'],
    ['AuditLog', '/admin/audit-log'],
  ])('routes %s at %s', (name, path) => {
    expect(router.resolve({ name }).path).toBe(path);
  });
});
