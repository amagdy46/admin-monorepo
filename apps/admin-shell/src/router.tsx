import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { getQueryClient } from '@repo/core'

export function getRouter() {
  const queryClient = getQueryClient()

  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    context: {
      queryClient,
    },
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
