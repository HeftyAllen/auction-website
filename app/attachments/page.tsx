import { CategoryPage } from '@/components/category-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Attachments | Titan Auctions',
  description: 'Bid on hydraulic breakers, augers, grapples, rippers, and compactors from top SA operators.',
}

export default function AttachmentsPage() {
  return <CategoryPage categorySlug="attachments" />
}
