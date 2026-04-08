"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import {
  listings,
  categories,
  formatZAR,
  getTimeRemaining,
  Listing,
  brands,
  provinces,
} from "@/lib/data"

export default function ListingsPage() {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedProvince, setSelectedProvince] = useState("all")
  const [selectedBrand, setSelectedBrand] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const matchesSearch = item.title
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory

      const matchesProvince =
        selectedProvince === "all" || item.province === selectedProvince

      const matchesBrand =
        selectedBrand === "all" || item.brand === selectedBrand

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter

      return (
        matchesSearch &&
        matchesCategory &&
        matchesProvince &&
        matchesBrand &&
        matchesStatus
      )
    })
  }, [search, selectedCategory, selectedProvince, selectedBrand, statusFilter])

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Listings</h1>
        <p className="text-zinc-400">Find and bid on heavy machinery</p>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <input
          type="text"
          placeholder="Search listings..."
          className="bg-zinc-900 border border-zinc-700 p-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="bg-zinc-900 border border-zinc-700 p-2 rounded"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="bg-zinc-900 border border-zinc-700 p-2 rounded"
          value={selectedProvince}
          onChange={(e) => setSelectedProvince(e.target.value)}
        >
          <option value="all">All Provinces</option>
          {provinces.map((prov) => (
            <option key={prov} value={prov}>
              {prov}
            </option>
          ))}
        </select>

        <select
          className="bg-zinc-900 border border-zinc-700 p-2 rounded"
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
        >
          <option value="all">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>

        <select
          className="bg-zinc-900 border border-zinc-700 p-2 rounded"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="live">Live</option>
          <option value="upcoming">Upcoming</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredListings.map((item) => (
          <ListingCard key={item.id} item={item} />
        ))}
      </div>

      {filteredListings.length === 0 && (
        <div className="text-center mt-10 text-zinc-500">
          No listings found.
        </div>
      )}
    </div>
  )
}

function ListingCard({ item }: { item: Listing }) {
  const time = getTimeRemaining(item.endTime)

  return (
    <div className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition">
      <div className="relative h-48 w-full">
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover"
        />
      </div>

      <div className="p-4 space-y-2">
        <h2 className="font-semibold text-lg line-clamp-2">
          {item.title}
        </h2>

        <p className="text-sm text-zinc-400">
          {item.brand} • {item.year} • {item.province}
        </p>

        <div className="flex justify-between items-center mt-2">
          <span className="text-green-400 font-bold">
            {formatZAR(item.currentBid)}
          </span>
          <span className="text-xs text-zinc-400">
            {time.hours}h {time.minutes}m
          </span>
        </div>

        <div className="flex gap-2 flex-wrap mt-2">
          {item.badges.map((badge) => (
            <span
              key={badge}
              className="text-xs bg-zinc-800 px-2 py-1 rounded"
            >
              {badge}
            </span>
          ))}
        </div>

        <div className="text-xs text-zinc-500 mt-2">
          Seller: {item.seller.name}
        </div>
      </div>
    </div>
  )
}
