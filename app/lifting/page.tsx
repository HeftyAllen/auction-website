import { CategoryPage } from '@/components/category-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Lifting Equipment | Titan Auctions',
  description: 'Bid on cranes, forklifts, telehandlers, boom lifts, and cherry pickers from top SA operators.',
}

export default function LiftingPage() {
  return <CategoryPage categorySlug="lifting" />
}
