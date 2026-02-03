import { createRoute } from '@tanstack/react-router'
import type { AnyRoute } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { tiersSearchSchema } from '../schemas/search-params'
import { LoyaltyLayout } from './loyalty'
import { LoyaltyIndexPage } from './loyalty.index'
import { TiersPage } from './loyalty.tiers'

export function createLoyaltyModuleRoutes<T extends AnyRoute>(rootRoute: T) {
  const loyaltyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'loyalty',
    component: LoyaltyLayout,
  })

  const loyaltyIndexRoute = createRoute({
    getParentRoute: () => loyaltyRoute,
    path: '/',
    component: LoyaltyIndexPage,
  })

  const tiersRoute = createRoute({
    getParentRoute: () => loyaltyRoute,
    path: 'tiers',
    validateSearch: zodValidator(tiersSearchSchema),
    component: () => {
      const search = tiersRoute.useSearch()
      return <TiersPage search={search} />
    },
  })

  return loyaltyRoute.addChildren([loyaltyIndexRoute, tiersRoute])
}
