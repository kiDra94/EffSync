// #147 FE7: a router with the dashboard's targets for the component tests
import { createRouter, createMemoryHistory } from 'vue-router'

const names = ['Dashboard', 'TaskList', 'Chat', 'ClassList', 'DepartmentList', 'DocumentList', 'NoteLists', 'Grades', 'Schedules']

export async function makeRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: names.map((name) => ({ name, path: `/${name.toLowerCase()}`, component: { template: '<div />' } })),
  })
  router.push('/dashboard')
  await router.isReady()
  return router
}
