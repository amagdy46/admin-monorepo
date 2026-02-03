import { useQuery } from '@tanstack/react-query'

export interface Tier {
  id: string
  name: string
  minPoints: number
  benefits: string[]
  status: 'active' | 'inactive'
}

const mockTiers: Tier[] = [
  {
    id: '1',
    name: 'Bronze',
    minPoints: 0,
    benefits: ['5% discount on purchases', 'Birthday bonus'],
    status: 'active',
  },
  {
    id: '2',
    name: 'Silver',
    minPoints: 1000,
    benefits: ['10% discount on purchases', 'Birthday bonus', 'Free shipping'],
    status: 'active',
  },
  {
    id: '3',
    name: 'Gold',
    minPoints: 5000,
    benefits: ['15% discount on purchases', 'Birthday bonus', 'Free shipping', 'Early access'],
    status: 'active',
  },
  {
    id: '4',
    name: 'Platinum',
    minPoints: 10000,
    benefits: ['20% discount on purchases', 'Birthday bonus', 'Free shipping', 'Early access', 'VIP support'],
    status: 'inactive',
  },
]

async function fetchTiers(status: 'active' | 'inactive' | 'all'): Promise<Tier[]> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  if (status === 'all') {
    return mockTiers
  }

  return mockTiers.filter((tier) => tier.status === status)
}

export function useTiers(status: 'active' | 'inactive' | 'all' = 'all') {
  return useQuery({
    queryKey: ['tiers', status],
    queryFn: () => fetchTiers(status),
  })
}
