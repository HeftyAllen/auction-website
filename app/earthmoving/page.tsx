import { CategoryPage } from '@/components/category-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Earthmoving Equipment | Titan Auctions',
  description: 'Bid on excavators, bulldozers, loaders, graders, and more earthmoving equipment from top SA operators.',
}

export default function EarthmovingPage() {
  return <CategoryPage categorySlug="earthmoving" />
}
