import { CategoryPage } from '@/components/category-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Construction Vehicles | Titan Auctions',
  description: 'Bid on dump trucks, tipper trucks, flatbeds, cement mixers, and more construction vehicles from top SA operators.',
}

export default function VehiclesPage() {
  return <CategoryPage categorySlug="vehicles" />
}
