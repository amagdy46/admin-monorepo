import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, Button } from '@repo/ui'

export const Route = createFileRoute('/loyalty/')({
  component: LoyaltyIndexPage,
})

function LoyaltyIndexPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card title="Total Members">
        <div className="text-3xl font-bold text-blue-500">12,847</div>
        <p className="text-gray-600 mt-2">+5.2% from last month</p>
      </Card>

      <Card title="Active Tiers">
        <div className="text-3xl font-bold text-green-500">3</div>
        <p className="text-gray-600 mt-2">Bronze, Silver, Gold</p>
      </Card>

      <Card title="Points Issued">
        <div className="text-3xl font-bold text-amber-500">2.4M</div>
        <p className="text-gray-600 mt-2">This month</p>
      </Card>

      <Card title="Quick Actions" className="md:col-span-2 lg:col-span-3">
        <div className="flex gap-4">
          <Link to="/loyalty/tiers" search={{ status: 'active', page: 1 }}>
            <Button>View Active Tiers</Button>
          </Link>
          <Link to="/loyalty/tiers" search={{ status: 'all', page: 1 }}>
            <Button variant="secondary">View All Tiers</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
