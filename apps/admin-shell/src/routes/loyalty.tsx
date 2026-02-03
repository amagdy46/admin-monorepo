import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/loyalty')({
  component: LoyaltyLayout,
})

function LoyaltyLayout() {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Loyalty Program</h1>
        <p className="text-gray-600 mt-1">Manage customer loyalty tiers and rewards</p>
      </div>
      <Outlet />
    </div>
  )
}
