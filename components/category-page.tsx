'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useMemo } from 'react'
import { Slider } from '@/components/ui/slider'
import { listings, categories, brands, provinces, formatZAR } from '@/lib/data'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | 'live' | 'upcoming' | 'closed'

interface CategoryPageProps {
  categorySlug: string
}

const STATUS_CFG = {
  live:     { label: 'LIVE',     bg: '#CC0000',               color: '#fff',                 dot: true  },
  upcoming: { label: 'UPCOMING', bg: 'rgba(212,168,71,.12)',   color: '#D4A847',              dot: false },
  closed:   { label: 'CLOSED',   bg: 'rgba(255,255,255,.05)',  color: 'rgba(255,255,255,.3)', dot: false },
}

export function CategoryPage({ categorySlug }: CategoryPageProps) {
  const category = categories.find(c => c.slug === categorySlug)

  const [selectedSub, setSelectedSub]           = useState<string | null>(null)
  const [statusFilter, setStatusFilter]          = useState<StatusFilter>('all')
  const [selectedBrands, setSelectedBrands]      = useState<string[]>([])
  const [yearRange, setYearRange]                = useState<[number, number]>([2010, 2024])
  const [hoursRange, setHoursRange]              = useState<[number, number]>([0, 20000])
  const [priceRange, setPriceRange]              = useState<[number, number]>([0, 5000000])
  const [selectedProvince, setSelectedProvince]  = useState('all')
  const [filtersOpen, setFiltersOpen]            = useState(false)
  const [viewMode, setViewMode]                  = useState<'grid' | 'list'>('grid')

  const filteredListings = useMemo(() => listings.filter(l => {
    if (l.category !== categorySlug) return false
    if (selectedSub && l.subcategory !== selectedSub) return false
    if (statusFilter !== 'all' && l.status !== statusFilter) return false
    if (selectedBrands.length > 0 && !selectedBrands.includes(l.brand)) return false
    if (l.year < yearRange[0] || l.year > yearRange[1]) return false
    if (l.hours < hoursRange[0] || l.hours > hoursRange[1]) return false
    if (l.currentBid < priceRange[0] || l.currentBid > priceRange[1]) return false
    if (selectedProvince !== 'all' && l.province !== selectedProvince) return false
    return true
  }), [categorySlug, selectedSub, statusFilter, selectedBrands, yearRange, hoursRange, priceRange, selectedProvince])

  const toggleBrand  = (b: string) => setSelectedBrands(p => p.includes(b) ? p.filter(x => x !== b) : [...p, b])
  const resetFilters = () => {
    setSelectedSub(null); setStatusFilter('all'); setSelectedBrands([])
    setYearRange([2010,2024]); setHoursRange([0,20000]); setPriceRange([0,5000000]); setSelectedProvince('all')
  }

  const liveCount     = filteredListings.filter(l => l.status === 'live').length
  const upcomingCount = filteredListings.filter(l => l.status === 'upcoming').length
  const closedCount   = filteredListings.filter(l => l.status === 'closed').length
  const activeFilterCount = (statusFilter !== 'all' ? 1 : 0) + selectedBrands.length + (selectedProvince !== 'all' ? 1 : 0)
    + (yearRange[0] !== 2010 || yearRange[1] !== 2024 ? 1 : 0)
    + (hoursRange[0] !== 0 || hoursRange[1] !== 20000 ? 1 : 0)
    + (priceRange[0] !== 0 || priceRange[1] !== 5000000 ? 1 : 0)

  if (!category) return (
    <div style={{ padding:'80px 48px', textAlign:'center' }}>
      <h1 style={{ color:'#fff', fontFamily:"'Barlow Condensed',sans-serif", fontSize:28 }}>Category not found</h1>
      <Link href="/auctions" style={{ color:'#CC0000', marginTop:16, display:'inline-block' }}>Browse All Auctions</Link>
    </div>
  )

  return (
    <div style={{ background:'#080808', minHeight:'100vh', fontFamily:"'Barlow', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        @keyframes livePulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(1.7)} }
        @keyframes fadeUp     { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes filterDrop { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

        /* sub-category chips */
        .sub-chip        { background:none; border:none; padding:8px 18px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:all .2s; border-radius:2px; white-space:nowrap; }
        .sub-chip.active { background:rgba(204,0,0,.14); color:#CC0000; border:1px solid rgba(204,0,0,.3); }
        .sub-chip.idle   { color:rgba(255,255,255,.32); border:1px solid transparent; }
        .sub-chip.idle:hover { color:rgba(255,255,255,.6); background:rgba(255,255,255,.04); }

        /* status filter pills */
        .spill { background:none; border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:7px 15px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; color:rgba(255,255,255,.38); cursor:pointer; transition:all .2s; text-transform:uppercase; white-space:nowrap; }
        .spill:hover  { border-color:rgba(255,255,255,.22); color:rgba(255,255,255,.65); }
        .spill.active { background:#CC0000; border-color:#CC0000; color:#fff; }

        /* filter panel trigger */
        .filter-btn { display:inline-flex; align-items:center; gap:7px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); border-radius:2px; padding:7px 15px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; color:rgba(255,255,255,.5); cursor:pointer; transition:all .2s; text-transform:uppercase; }
        .filter-btn:hover, .filter-btn.open { background:rgba(255,255,255,.07); border-color:rgba(255,255,255,.2); color:#fff; }
        .filter-btn.has-active { border-color:rgba(204,0,0,.4); color:#CC0000; background:rgba(204,0,0,.06); }

        /* filter dropdown panel */
        .filter-panel { background:#0d0d0d; border:1px solid rgba(255,255,255,.07); border-top:none; animation:filterDrop .22s cubic-bezier(.4,0,.2,1); }

        /* checkbox */
        .chk { width:13px; height:13px; border-radius:2px; flex-shrink:0; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .2s; }

        /* cards */
        .lot-card { background:#0d0d0d; border:1px solid rgba(255,255,255,.06); border-radius:3px; overflow:hidden; transition:border-color .3s,transform .3s,box-shadow .3s; display:flex; flex-direction:column; text-decoration:none; }
        .lot-card:hover { border-color:rgba(204,0,0,.4); transform:translateY(-4px); box-shadow:0 18px 52px rgba(0,0,0,.58); }
        .lot-card:hover .lot-img { transform:scale(1.06); }
        .lot-img { transition:transform .6s cubic-bezier(.4,0,.2,1); }

        .bid-btn { display:inline-flex; align-items:center; gap:5px; background:#CC0000; color:#fff; border:none; border-radius:2px; padding:9px 18px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer; position:relative; overflow:hidden; transition:background .2s; text-decoration:none; }
        .bid-btn::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.12); transform:translateX(-101%); transition:transform .25s; }
        .lot-card:hover .bid-btn::after { transform:translateX(0); }

        .view-btn        { background:none; border:none; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:background .2s; }
        .view-btn.active { background:#CC0000; }
        .view-btn.idle   { color:rgba(255,255,255,.3); }
        .view-btn.idle:hover { background:rgba(255,255,255,.06); color:rgba(255,255,255,.65); }

        /* slider overrides */
        .filter-slider [data-orientation="horizontal"] { height:2px; background:rgba(255,255,255,.1); }
        .filter-slider [role="slider"] { width:14px; height:14px; background:#CC0000; border:none; box-shadow:none; }
        .filter-slider [data-orientation="horizontal"] > span:first-child > span { background:#CC0000; }

        .fselect { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:8px 12px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:600; letter-spacing:1.5px; color:rgba(255,255,255,.45); cursor:pointer; outline:none; text-transform:uppercase; transition:border-color .2s; width:100%; }
        .fselect:focus { border-color:rgba(204,0,0,.4); }
        .fselect option { background:#111; }
      `}</style>

      {/* ─── CATEGORY HEADER ─────────────────────────── */}
      <div style={{ borderBottom:'1px solid rgba(255,255,255,.05)', padding:'30px 0 0' }}>
        <div style={{ maxWidth:1380, margin:'0 auto', padding:'0 48px' }}>

          {/* Breadcrumb */}
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:20 }}>
            {[{ href:'/', label:'Home' }, { href:'/auctions', label:'Auctions' }].map((crumb, i) => (
              <span key={crumb.href} style={{ display:'flex', alignItems:'center', gap:8 }}>
                <Link href={crumb.href} style={{ color:'rgba(255,255,255,.28)', fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1.5px', textTransform:'uppercase', textDecoration:'none' }}>{crumb.label}</Link>
                <span style={{ color:'rgba(255,255,255,.14)', fontSize:10 }}>/</span>
              </span>
            ))}
            <span style={{ color:'rgba(255,255,255,.55)', fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1.5px', textTransform:'uppercase' }}>{category.name}</span>
          </div>

          {/* Title + live stats */}
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:16, marginBottom:24 }}>
            <div style={{ display:'flex', alignItems:'flex-end', gap:20 }}>
              <h1 style={{ fontFamily:"'Bebas Neue'", fontSize:58, letterSpacing:'3px', color:'#fff', margin:0, lineHeight:1 }}>{category.name}</h1>

              {/* Stat chips */}
              <div style={{ display:'flex', gap:0, border:'1px solid rgba(255,255,255,.07)', borderRadius:3, overflow:'hidden', marginBottom:4 }}>
                {[
                  { label:'Lots',     val:filteredListings.length, color:'#fff'    },
                  { label:'Live',     val:liveCount,               color:'#CC0000', pulse:true },
                  { label:'Upcoming', val:upcomingCount,           color:'#D4A847' },
                ].map(({ label, val, color, pulse }, i) => (
                  <div key={label} style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'8px 18px', borderRight:i<2?'1px solid rgba(255,255,255,.07)':undefined }}>
                    <span style={{ fontFamily:"'Barlow Condensed'", fontSize:8, fontWeight:700, letterSpacing:'2.5px', color:'rgba(255,255,255,.2)', textTransform:'uppercase', marginBottom:3 }}>{label}</span>
                    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                      {pulse && val > 0 && <span style={{ width:4, height:4, borderRadius:'50%', background:color, animation:'livePulse 1.4s ease-in-out infinite', flexShrink:0 }} />}
                      <span style={{ fontFamily:"'JetBrains Mono'", fontSize:18, fontWeight:500, color, letterSpacing:'-0.5px' }}>{val}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Subcategory tab strip ── */}
          <div style={{ display:'flex', gap:2, paddingBottom:2, overflowX:'auto' }}>
            <button className={`sub-chip ${selectedSub===null?'active':'idle'}`} onClick={() => setSelectedSub(null)}>All</button>
            {category.subcategories.map(sub => (
              <button key={sub} className={`sub-chip ${selectedSub===sub?'active':'idle'}`} onClick={() => setSelectedSub(sub)}>
                {sub.replace(/-/g,' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── STICKY TOOLBAR ──────────────────────────── */}
      <div style={{ position:'sticky', top:64, zIndex:30, background:'rgba(8,8,8,.96)', backdropFilter:'blur(12px)', borderBottom:'1px solid rgba(255,255,255,.05)' }}>
        <div style={{ maxWidth:1380, margin:'0 auto', padding:'0 48px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 0', flexWrap:'wrap' }}>

            {/* Status pills */}
            {(['all','live','upcoming','closed'] as const).map(s => (
              <button key={s} className={`spill ${statusFilter===s?'active':''}`} onClick={() => setStatusFilter(s)}>
                {s==='all'       ? `All (${filteredListings.length})`
                 :s==='live'     ? `● Live (${liveCount})`
                 :s==='upcoming' ? `Upcoming (${upcomingCount})`
                 :                 `Closed (${closedCount})`}
              </button>
            ))}

            <span style={{ width:1, height:18, background:'rgba(255,255,255,.08)', margin:'0 4px', flexShrink:0 }} />

            {/* REFINE button */}
            <button
              className={`filter-btn ${filtersOpen?'open':''} ${activeFilterCount>0?'has-active':''}`}
              onClick={() => setFiltersOpen(p => !p)}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
              Refine
              {activeFilterCount > 0 && (
                <span style={{ background:'#CC0000', color:'#fff', fontFamily:"'JetBrains Mono'", fontSize:9, padding:'1px 5px', borderRadius:2, marginLeft:2 }}>{activeFilterCount}</span>
              )}
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform:filtersOpen?'rotate(180deg)':'none', transition:'transform .2s', marginLeft:2 }}><polyline points="6 9 12 15 18 9"/></svg>
            </button>

            {activeFilterCount > 0 && (
              <button onClick={resetFilters}
                style={{ background:'none', border:'none', color:'rgba(255,255,255,.28)', fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', cursor:'pointer', padding:'7px 8px', transition:'color .2s' }}
                onMouseEnter={e => (e.currentTarget.style.color='#CC0000')}
                onMouseLeave={e => (e.currentTarget.style.color='rgba(255,255,255,.28)')}>
                × RESET
              </button>
            )}

            {/* Spacer + results + view toggle */}
            <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontFamily:"'JetBrains Mono'", fontSize:10, color:'rgba(255,255,255,.18)' }}>{filteredListings.length} LOTS</span>
              <div style={{ display:'flex', border:'1px solid rgba(255,255,255,.08)', borderRadius:2, overflow:'hidden' }}>
                <button className={`view-btn ${viewMode==='grid'?'active':'idle'}`} onClick={() => setViewMode('grid')} aria-label="Grid">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill={viewMode==='grid'?'#fff':'currentColor'}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                </button>
                <button className={`view-btn ${viewMode==='list'?'active':'idle'}`} onClick={() => setViewMode('list')} aria-label="List">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={viewMode==='list'?'#fff':'currentColor'} strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Collapsible filter panel ── */}
        {filtersOpen && (
          <div className="filter-panel">
            <div style={{ maxWidth:1380, margin:'0 auto', padding:'24px 48px 28px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:32 }}>

                {/* Brand */}
                <div>
                  <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.22)', textTransform:'uppercase', marginBottom:12 }}>Brand</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:0, maxHeight:180, overflowY:'auto' }}>
                    {brands.map(brand => (
                      <label key={brand} style={{ display:'flex', alignItems:'center', gap:9, padding:'5px 0', cursor:'pointer' }} onClick={() => toggleBrand(brand)}>
                        <div className="chk" style={{ border:`1px solid ${selectedBrands.includes(brand)?'#CC0000':'rgba(255,255,255,.18)'}`, background:selectedBrands.includes(brand)?'#CC0000':'transparent' }}>
                          {selectedBrands.includes(brand) && <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5"><polyline points="20 6 9 17 4 12"/></svg>}
                        </div>
                        <span style={{ fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1px', color:'rgba(255,255,255,.42)' }}>{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Year */}
                <div className="filter-slider">
                  <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.22)', textTransform:'uppercase', marginBottom:16 }}>Year</div>
                  <Slider value={yearRange} onValueChange={v => setYearRange(v as [number,number])} min={2010} max={2024} step={1} className="mb-4" />
                  <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'JetBrains Mono'", fontSize:11, color:'rgba(255,255,255,.32)' }}>
                    <span>{yearRange[0]}</span><span>{yearRange[1]}</span>
                  </div>
                </div>

                {/* Hours */}
                <div className="filter-slider">
                  <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.22)', textTransform:'uppercase', marginBottom:16 }}>Operating Hours</div>
                  <Slider value={hoursRange} onValueChange={v => setHoursRange(v as [number,number])} min={0} max={20000} step={500} className="mb-4" />
                  <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'JetBrains Mono'", fontSize:11, color:'rgba(255,255,255,.32)' }}>
                    <span>{hoursRange[0].toLocaleString()}h</span><span>{hoursRange[1].toLocaleString()}h</span>
                  </div>
                </div>

                {/* Price */}
                <div className="filter-slider">
                  <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.22)', textTransform:'uppercase', marginBottom:16 }}>Price (ZAR)</div>
                  <Slider value={priceRange} onValueChange={v => setPriceRange(v as [number,number])} min={0} max={5000000} step={50000} className="mb-4" />
                  <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'JetBrains Mono'", fontSize:11, color:'rgba(255,255,255,.32)' }}>
                    <span>{formatZAR(priceRange[0])}</span><span>{formatZAR(priceRange[1])}</span>
                  </div>
                </div>

                {/* Province */}
                <div>
                  <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.22)', textTransform:'uppercase', marginBottom:12 }}>Province</div>
                  <select className="fselect" value={selectedProvince} onChange={e => setSelectedProvince(e.target.value)}>
                    <option value="all">All Provinces</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── LISTINGS ────────────────────────────────── */}
      <div style={{ maxWidth:1380, margin:'0 auto', padding:'36px 48px 80px' }}>

        {filteredListings.length === 0 && (
          <div style={{ padding:'90px 0', textAlign:'center' }}>
            <div style={{ fontFamily:"'Bebas Neue'", fontSize:40, letterSpacing:'4px', color:'rgba(255,255,255,.07)', marginBottom:12 }}>No Results</div>
            <div style={{ fontFamily:"'Barlow Condensed'", fontSize:13, letterSpacing:'2px', color:'rgba(255,255,255,.18)', textTransform:'uppercase', marginBottom:28 }}>Try adjusting your filters</div>
            <button onClick={resetFilters} style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#CC0000', color:'#fff', border:'none', borderRadius:2, padding:'11px 24px', fontFamily:"'Barlow Condensed'", fontSize:11, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', cursor:'pointer' }}>
              Clear Filters
            </button>
          </div>
        )}

        {/* GRID */}
        {viewMode === 'grid' && filteredListings.length > 0 && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16 }}>
            {filteredListings.map((listing, idx) => {
              const sc = STATUS_CFG[listing.status]
              return (
                <Link key={listing.id} href={`/auctions/${listing.id}`} className="lot-card"
                  style={{ animation:`fadeUp .4s cubic-bezier(.4,0,.2,1) ${idx*.05}s both` }}>
                  <div style={{ position:'relative', paddingBottom:'60%', overflow:'hidden', background:'#111' }}>
                    <Image src={listing.image} alt={listing.title} fill className="lot-img" style={{ objectFit:'cover' }} />
                    <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'58%', background:'linear-gradient(to top, rgba(10,10,10,.95), transparent)' }} />
                    <div style={{ position:'absolute', top:10, left:10, display:'inline-flex', alignItems:'center', gap:5,
                      background:sc.bg, color:sc.color, fontFamily:"'Barlow Condensed'", fontSize:9, fontWeight:700, letterSpacing:'2px', padding:'3px 8px', borderRadius:2 }}>
                      {sc.dot && <span style={{ width:5, height:5, borderRadius:'50%', background:'#fff', animation:'livePulse 1.4s ease-in-out infinite' }} />}
                      {sc.label}
                    </div>
                    <div style={{ position:'absolute', bottom:10, left:12, fontFamily:"'Bebas Neue'", fontSize:13, letterSpacing:'3px', color:'rgba(255,255,255,.4)' }}>{listing.brand}</div>
                  </div>
                  <div style={{ padding:'14px 15px 15px', flex:1, display:'flex', flexDirection:'column' }}>
                    <div style={{ fontFamily:"'Barlow Condensed'", fontSize:15, fontWeight:600, color:'#fff', lineHeight:1.25, marginBottom:10, minHeight:'2.5em' }}>{listing.title}</div>
                    <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:13 }}>
                      {[listing.year.toString(), `${listing.hours.toLocaleString()} HRS`, listing.province.slice(0,3).toUpperCase()].map(s => (
                        <span key={s} style={{ fontFamily:"'JetBrains Mono'", fontSize:9, letterSpacing:'1.5px', color:'rgba(255,255,255,.27)', background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.07)', borderRadius:2, padding:'3px 6px' }}>{s}</span>
                      ))}
                    </div>
                    <div style={{ marginTop:'auto', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div>
                        <div style={{ fontFamily:"'Barlow Condensed'", fontSize:8, letterSpacing:'2.5px', color:'rgba(255,255,255,.18)', textTransform:'uppercase', marginBottom:3 }}>Current Bid</div>
                        <div style={{ fontFamily:"'JetBrains Mono'", fontSize:18, fontWeight:500, color:'#D4A847' }}>{formatZAR(listing.currentBid)}</div>
                      </div>
                      <span className="bid-btn">BID <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* LIST */}
        {viewMode === 'list' && filteredListings.length > 0 && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {filteredListings.map((listing, idx) => {
              const sc = STATUS_CFG[listing.status]
              return (
                <Link key={listing.id} href={`/auctions/${listing.id}`}
                  style={{ display:'flex', background:'#0d0d0d', border:'1px solid rgba(255,255,255,.06)', borderRadius:3, overflow:'hidden', textDecoration:'none', transition:'border-color .25s', animation:`fadeUp .35s cubic-bezier(.4,0,.2,1) ${idx*.04}s both` }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor='rgba(204,0,0,.35)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor='rgba(255,255,255,.06)')}>
                  {/* Thumbnail */}
                  <div style={{ width:210, flexShrink:0, position:'relative', overflow:'hidden', background:'#111' }}>
                    <Image src={listing.image} alt={listing.title} fill style={{ objectFit:'cover' }} />
                  </div>
                  {/* Info */}
                  <div style={{ flex:1, padding:'18px 24px', display:'flex', flexDirection:'column', gap:8 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:sc.bg, color:sc.color, fontFamily:"'Barlow Condensed'", fontSize:9, fontWeight:700, letterSpacing:'2px', padding:'3px 8px', borderRadius:2 }}>
                        {sc.dot && <span style={{ width:4, height:4, borderRadius:'50%', background:'#fff', animation:'livePulse 1.4s ease-in-out infinite' }} />}
                        {sc.label}
                      </span>
                      <span style={{ fontFamily:"'Barlow Condensed'", fontSize:10, letterSpacing:'2px', color:'rgba(255,255,255,.22)', textTransform:'uppercase' }}>{listing.brand}</span>
                      <span style={{ fontFamily:"'Barlow Condensed'", fontSize:10, letterSpacing:'1.5px', color:'rgba(255,255,255,.17)', textTransform:'uppercase', marginLeft:'auto' }}>{listing.category}</span>
                    </div>
                    <div style={{ fontFamily:"'Barlow Condensed'", fontSize:18, fontWeight:600, color:'#fff', lineHeight:1.2 }}>{listing.title}</div>
                    <div style={{ display:'flex', gap:18, flexWrap:'wrap' }}>
                      {[listing.year, `${listing.hours.toLocaleString()} HRS`, listing.province].map((v, i) => (
                        <span key={i} style={{ fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1.5px', color:'rgba(255,255,255,.28)', textTransform:'uppercase' }}>{v}</span>
                      ))}
                    </div>
                    <div style={{ marginTop:'auto', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div>
                        <div style={{ fontFamily:"'Barlow Condensed'", fontSize:8, letterSpacing:'2.5px', color:'rgba(255,255,255,.18)', textTransform:'uppercase', marginBottom:3 }}>Current Bid</div>
                        <div style={{ fontFamily:"'JetBrains Mono'", fontSize:22, fontWeight:500, color:'#D4A847' }}>{formatZAR(listing.currentBid)}</div>
                      </div>
                      <span className="bid-btn" style={{ padding:'10px 20px' }}>BID NOW</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}