// FE5: a router and a signed-in user for the shell's component tests
import { vi } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const names = ['Dashboard', 'TaskList', 'Calendar', 'Chat', 'DocumentList', 'NoteLists', 'TemplateLists', 'ClassList',
  'Schedules', 'Grades', 'AdminUsers', 'AuditLog', 'SubjectList', 'RoomList', 'DepartmentList', 'UserProfile',
  'Settings', 'PermissionsDetail', 'Login']

export function makeRouter(path = '/dashboard') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: names.map((name) => ({
      name,
      path: name === 'UserProfile' ? '/profile/:id' : `/${name.toLowerCase()}`,
      component: { template: '<div />' },
    })),
  })
  router.push(path === '/dashboard' ? '/dashboard' : path)
  return router
}

export function signInAs(role, extra = {}) {
  useAuthStore.mockReturnValue({
    isAuthenticated: true,
    userRole: role,
    isAdmin: ['admin', 'superuser'].includes(role),
    userId: 2,
    userDetails: { username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrerin' },
    profilePicture: null,
    logout: vi.fn(),
    ...extra,
  })
}
