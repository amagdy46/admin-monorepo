import { createFileRoute } from '@tanstack/react-router'
import { Card } from '@repo/ui'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to the Admin Dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Total Users">
          <div className="text-3xl font-bold text-blue-500">24,521</div>
          <p className="text-gray-600 mt-2">+12% from last month</p>
        </Card>

        <Card title="Revenue">
          <div className="text-3xl font-bold text-green-500">$48,352</div>
          <p className="text-gray-600 mt-2">+8% from last month</p>
        </Card>

        <Card title="Orders">
          <div className="text-3xl font-bold text-amber-500">1,423</div>
          <p className="text-gray-600 mt-2">+5% from last month</p>
        </Card>

        <Card title="Active Sessions">
          <div className="text-3xl font-bold text-slate-500">847</div>
          <p className="text-gray-600 mt-2">Real-time</p>
        </Card>
      </div>

      <Card title="Recent Activity">
        <ul className="divide-y divide-gray-200">
          {[
            { action: 'New user registered', time: '2 minutes ago' },
            { action: 'Order #1234 completed', time: '15 minutes ago' },
            { action: 'Product updated', time: '1 hour ago' },
            { action: 'New review received', time: '2 hours ago' },
          ].map((item, index) => (
            <li key={index} className="py-3 flex justify-between">
              <span className="text-gray-900">{item.action}</span>
              <span className="text-gray-500 text-sm">{item.time}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
