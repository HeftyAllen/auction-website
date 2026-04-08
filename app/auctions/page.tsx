'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useMemo } from 'react'
import { listings, categories, brands, provinces, formatZAR } from '@/lib/data'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | 'live' | 'upcoming' | 'closed'

const STATUS_CFG = {
  live:     { label: 'LIVE',     bg: '#CC0000',               color: '#fff',                 dot: true  },
  upcoming: { label: 'UPCOMING', bg: 'rgba(212,168,71,.12)',   color: '#D4A847',              dot: false },
  closed:   { label: 'CLOSED',   bg: 'rgba(255,255,255,.05)',  color: 'rgba(255,255,255,.3)', dot: false },
}

export default function AuctionsPage() {
  const [statusFilter, setStatusFilter]     = useState<StatusFilter>('all')
  const [selectedCat, setSelectedCat]       = useState('all')
  const [selectedBrand, setSelectedBrand]   = useState('all')
  const [selectedProvince, setSelectedProvince] = useState('all')
  const [search, setSearch]                 = useState('')

  const filtered = useMemo(() => listings.filter(l => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false
    if (selectedCat !== 'all' && l.category !== selectedCat) return false
    if (selectedBrand !== 'all' && l.brand !== selectedBrand) return false
    if (selectedProvince !== 'all' && l.province !== selectedProvince) return false
    if (search && !l.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [statusFilter, selectedCat, selectedBrand, selectedProvince, search])

  const liveCount     = listings.filter(l => l.status === 'live').length
  const upcomingCount = listings.filter(l => l.status === 'upcoming').length
  const closedCount   = listings.filter(l => l.status === 'closed').length

  const heroLot  = filtered.find(l => l.status === 'live') ?? filtered[0]
  const restLots = heroLot ? filtered.filter(l => l.id !== heroLot.id) : filtered

  const hasFilters = statusFilter !== 'all' || selectedCat !== 'all' || selectedBrand !== 'all' || selectedProvince !== 'all' || search
  const reset = () => { setStatusFilter('all'); setSelectedCat('all'); setSelectedBrand('all'); setSelectedProvince('all'); setSearch('') }

  return (
    <div style={{ background: '#080808', minHeight: '100vh', fontFamily: "'Barlow', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        @keyframes livePulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(1.7)} }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

        /* ── filter bar ── */
        .fpill { background:none; border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:7px 15px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; color:rgba(255,255,255,.38); cursor:pointer; transition:all .2s; text-transform:uppercase; white-space:nowrap; }
        .fpill:hover { border-color:rgba(255,255,255,.22); color:rgba(255,255,255,.65); }
        .fpill.active { background:#CC0000; border-color:#CC0000; color:#fff; }

        .fselect { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:7px 12px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:600; letter-spacing:1.5px; color:rgba(255,255,255,.42); cursor:pointer; outline:none; text-transform:uppercase; transition:border-color .2s; }
        .fselect:focus { border-color:rgba(204,0,0,.45); }
        .fselect option { background:#111; }

        .search-inp { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:7px 34px 7px 13px; color:#fff; font-family:'Barlow Condensed',sans-serif; font-size:12px; letter-spacing:.5px; outline:none; transition:border-color .25s; width:210px; }
        .search-inp:focus { border-color:rgba(204,0,0,.4); }
        .search-inp::placeholder { color:rgba(255,255,255,.18); }

        /* ── cards ── */
        .lot-card { background:#0d0d0d; border:1px solid rgba(255,255,255,.06); border-radius:3px; overflow:hidden; transition:border-color .3s,transform .3s,box-shadow .3s; display:flex; flex-direction:column; text-decoration:none; }
        .lot-card:hover { border-color:rgba(204,0,0,.4); transform:translateY(-4px); box-shadow:0 20px 56px rgba(0,0,0,.6); }
        .lot-card:hover .lot-img { transform:scale(1.06); }
        .lot-img { transition:transform .6s cubic-bezier(.4,0,.2,1); }

        .hero-link { text-decoration:none; display:grid; border-radius:3px; overflow:hidden; border:1px solid rgba(255,255,255,.07); transition:border-color .3s; }
        .hero-link:hover { border-color:rgba(204,0,0,.35); }
        .hero-link:hover .hero-img { transform:scale(1.04); }
        .hero-img { transition:transform .8s cubic-bezier(.4,0,.2,1); }

        .bid-btn { display:inline-flex; align-items:center; gap:6px; background:#CC0000; color:#fff; border:none; border-radius:2px; padding:10px 20px; font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer; overflow:hidden; transition:opacity .2s; text-decoration:none; position:relative; }
        .bid-btn::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.12); transform:translateX(-101%); transition:transform .25s; }
        .bid-btn:hover::after { transform:translateX(0); }

        .divider { height:1px; background:rgba(255,255,255,.05); }
      `}</style>

      {/* ─── MASTHEAD ─────────────────────────────────── */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,.05)', padding: '30px 0 0' }}>
        <div style={{ maxWidth: 1380, margin: '0 auto', padding: '0 48px' }}>

          {/* Breadcrumb */}
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:20 }}>
            <Link href="/" style={{ color:'rgba(255,255,255,.28)', fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1.5px', textTransform:'uppercase', textDecoration:'none' }}>Home</Link>
            <span style={{ color:'rgba(255,255,255,.14)', fontSize:10 }}>/</span>
            <span style={{ color:'rgba(255,255,255,.55)', fontFamily:"'Barlow Condensed'", fontSize:11, letterSpacing:'1.5px', textTransform:'uppercase' }}>Auctions</span>
          </div>

          {/* Title + counters */}
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:16, marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'flex-end', gap:24 }}>
              <h1 style={{ fontFamily:"'Bebas Neue'", fontSize:58, letterSpacing:'3px', color:'#fff', margin:0, lineHeight:1 }}>All Auctions</h1>

              <div style={{ display:'flex', gap:24, paddingBottom:6 }}>
                {[
                  { label:'Total', val:listings.length, color:'#CC0000' },
                  { label:'Live',  val:liveCount,        color:'#CC0000', pulse:true },
                  { label:'Upcoming', val:upcomingCount, color:'#D4A847' },
                ].map(({ label, val, color, pulse }) => (
                  <div key={label} style={{ display:'flex', flexDirection:'column', gap:2 }}>
                    <span style={{ fontFamily:"'Barlow Condensed'", fontSize:9, fontWeight:700, letterSpacing:'2.5px', color:'rgba(255,255,255,.22)', textTransform:'uppercase' }}>{label}</span>
                    <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                      {pulse && val > 0 && <span style={{ width:5, height:5, borderRadius:'50%', background:color, animation:'livePulse 1.4s ease-in-out infinite', display:'block', flexShrink:0 }} />}
                      <span style={{ fontFamily:"'JetBrains Mono'", fontSize:20, fontWeight:500, color, letterSpacing:'-0.5px' }}>{val}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search */}
            <div style={{ position:'relative', paddingBottom:4 }}>
              <input className="search-inp" placeholder="Search lots, brand, model…" value={search} onChange={e => setSearch(e.target.value)} />
              <svg style={{ position:'absolute', right:11, top:'50%', transform:'translateY(-55%)', pointerEvents:'none' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
          </div>

          {/* ── Horizontal filter bar ── */}
          <div style={{ display:'flex', alignItems:'center', gap:6, padding:'12px 0', borderTop:'1px solid rgba(255,255,255,.05)', flexWrap:'wrap' }}>
            {/* Status pills */}
            {(['all','live','upcoming','closed'] as const).map(s => (
              <button key={s} className={`fpill ${statusFilter===s?'active':''}`} onClick={() => setStatusFilter(s)}>
                {s==='all'       ? `All (${listings.length})`
                 :s==='live'     ? `● Live (${liveCount})`
                 :s==='upcoming' ? `Upcoming (${upcomingCount})`
                 :                 `Closed (${closedCount})`}
              </button>
            ))}

            <span style={{ width:1, height:18, background:'rgba(255,255,255,.1)', margin:'0 4px', flexShrink:0 }} />

            {/* Dropdowns */}
            <select className="fselect" value={selectedCat} onChange={e => setSelectedCat(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <select className="fselect" value={selectedBrand} onChange={e => setSelectedBrand(e.target.value)}>
              <option value="all">All Brands</option>
              {brands.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            <select className="fselect" value={selectedProvince} onChange={e => setSelectedProvince(e.target.value)}>
              <option value="all">All Provinces</option>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>

            {hasFilters && (
              <button onClick={reset}
                style={{ background:'none', border:'none', color:'rgba(255,255,255,.28)', fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', cursor:'pointer', padding:'7px 10px', transition:'color .2s' }}
                onMouseEnter={e => (e.currentTarget.style.color='#CC0000')}
                onMouseLeave={e => (e.currentTarget.style.color='rgba(255,255,255,.28)')}>
                × RESET
              </button>
            )}

            <span style={{ marginLeft:'auto', fontFamily:"'JetBrains Mono'", fontSize:10, color:'rgba(255,255,255,.18)', flexShrink:0 }}>
              {filtered.length} LOTS
            </span>
          </div>
        </div>
      </div>

      {/* ─── BODY ─────────────────────────────────────── */}
      <div style={{ maxWidth:1380, margin:'0 auto', padding:'40px 48px 80px' }}>

        {filtered.length === 0 && (
          <div style={{ padding:'100px 0', textAlign:'center' }}>
            <div style={{ fontFamily:"'Bebas Neue'", fontSize:40, letterSpacing:'4px', color:'rgba(255,255,255,.08)', marginBottom:12 }}>No Results Found</div>
            <div style={{ fontFamily:"'Barlow Condensed'", fontSize:13, letterSpacing:'2px', color:'rgba(255,255,255,.18)', textTransform:'uppercase', marginBottom:28 }}>Try adjusting your filters</div>
            <button onClick={reset} className="bid-btn">Clear All Filters</button>
          </div>
        )}

        {filtered.length > 0 && (
          <>
            {/* ─ HERO LOT ─ */}
            {heroLot && (
              <Link href={`/auctions/${heroLot.id}`} className="hero-link"
                style={{ gridTemplateColumns:'1fr 360px', minHeight:380, marginBottom:36, animation:'fadeUp .5s cubic-bezier(.4,0,.2,1) both' }}>

                {/* Image */}
                <div style={{ position:'relative', overflow:'hidden', background:'#111', minHeight:360 }}>
                  <Image src={heroLot.image} alt={heroLot.title} fill className="hero-img" style={{ objectFit:'cover' }} />
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(110deg, transparent 35%, rgba(13,13,13,.96) 75%)' }} />
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(13,13,13,.5) 0%, transparent 40%)' }} />
                  {/* Status */}
                  <div style={{ position:'absolute', top:20, left:20, display:'inline-flex', alignItems:'center', gap:6,
                    background: STATUS_CFG[heroLot.status].bg, color: STATUS_CFG[heroLot.status].color,
                    fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'2.5px', padding:'5px 10px', borderRadius:2 }}>
                    {STATUS_CFG[heroLot.status].dot && <span style={{ width:6, height:6, borderRadius:'50%', background:'#fff', animation:'livePulse 1.4s ease-in-out infinite' }} />}
                    {STATUS_CFG[heroLot.status].label}
                  </div>
                  {/* Brand watermark */}
                  <div style={{ position:'absolute', bottom:16, left:20, fontFamily:"'Bebas Neue'", fontSize:72, letterSpacing:'5px', color:'rgba(255,255,255,.06)', lineHeight:1, pointerEvents:'none' }}>
                    {heroLot.brand}
                  </div>
                </div>

                {/* Detail panel */}
                <div style={{ background:'#0d0d0d', borderLeft:'1px solid rgba(255,255,255,.06)', padding:'36px 32px', display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
                  <div>
                    <div style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.2)', textTransform:'uppercase', marginBottom:10 }}>Featured Lot</div>
                    <div style={{ fontFamily:"'Bebas Neue'", fontSize:30, letterSpacing:'2px', color:'#fff', lineHeight:1.1, marginBottom:28 }}>{heroLot.title}</div>

                    {/* Specs table */}
                    <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
                      {[
                        ['Year',     heroLot.year],
                        ['Hours',    `${heroLot.hours.toLocaleString()} hrs`],
                        ['Location', heroLot.province],
                        ['Category', heroLot.category],
                      ].map(([k,v]) => (
                        <div key={String(k)} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,.04)' }}>
                          <span style={{ fontFamily:"'Barlow Condensed'", fontSize:10, letterSpacing:'2px', color:'rgba(255,255,255,.22)', textTransform:'uppercase' }}>{k}</span>
                          <span style={{ fontFamily:"'JetBrains Mono'", fontSize:11, color:'rgba(255,255,255,.5)' }}>{String(v).toUpperCase()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop:28 }}>
                    <div style={{ fontFamily:"'Barlow Condensed'", fontSize:9, letterSpacing:'3px', color:'rgba(255,255,255,.2)', textTransform:'uppercase', marginBottom:5 }}>Current Bid</div>
                    <div style={{ fontFamily:"'JetBrains Mono'", fontSize:34, fontWeight:500, color:'#D4A847', letterSpacing:'-1px', marginBottom:18 }}>{formatZAR(heroLot.currentBid)}</div>
                    <span className="bid-btn" style={{ width:'100%', justifyContent:'center', padding:'13px', fontSize:12, letterSpacing:'3px' }}>
                      Place Bid
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Section header */}
            {restLots.length > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:22 }}>
                <span style={{ fontFamily:"'Barlow Condensed'", fontSize:10, fontWeight:700, letterSpacing:'3px', color:'rgba(255,255,255,.18)', textTransform:'uppercase', whiteSpace:'nowrap' }}>All Lots</span>
                <div className="divider" style={{ flex:1 }} />
                <span style={{ fontFamily:"'JetBrains Mono'", fontSize:10, color:'rgba(255,255,255,.18)' }}>{restLots.length}</span>
              </div>
            )}

            {/* 4-column grid */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:14 }}>
              {restLots.map((listing, idx) => {
                const sc = STATUS_CFG[listing.status]
                return (
                  <Link key={listing.id} href={`/auctions/${listing.id}`} className="lot-card"
                    style={{ animation:`fadeUp .4s cubic-bezier(.4,0,.2,1) ${idx*.04}s both` }}>
                    <div style={{ position:'relative', paddingBottom:'62%', overflow:'hidden', background:'#111' }}>
                      <Image src={listing.image} alt={listing.title} fill className="lot-img" style={{ objectFit:'cover' }} />
                      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'60%', background:'linear-gradient(to top, rgba(10,10,10,.95), transparent)' }} />
                      <div style={{ position:'absolute', top:8, left:8, display:'inline-flex', alignItems:'center', gap:4,
                        background:sc.bg, color:sc.color, fontFamily:"'Barlow Condensed'", fontSize:9, fontWeight:700, letterSpacing:'2px', padding:'3px 7px', borderRadius:2 }}>
                        {sc.dot && <span style={{ width:4, height:4, borderRadius:'50%', background:'#fff', animation:'livePulse 1.4s ease-in-out infinite' }} />}
                        {sc.label}
                      </div>
                      <div style={{ position:'absolute', bottom:8, left:10, fontFamily:"'Bebas Neue'", fontSize:12, letterSpacing:'3px', color:'rgba(255,255,255,.38)' }}>{listing.brand}</div>
                    </div>
                    <div style={{ padding:'12px 13px 13px', flex:1, display:'flex', flexDirection:'column' }}>
                      <div style={{ fontFamily:"'Barlow Condensed'", fontSize:14, fontWeight:600, color:'#fff', lineHeight:1.25, marginBottom:8, minHeight:'2.4em' }}>{listing.title}</div>
                      <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:11 }}>
                        {[listing.year.toString(), `${listing.hours.toLocaleString()}h`, listing.province.slice(0,3).toUpperCase()].map(s => (
                          <span key={s} style={{ fontFamily:"'JetBrains Mono'", fontSize:8, letterSpacing:'1px', color:'rgba(255,255,255,.25)', background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.07)', borderRadius:2, padding:'2px 5px' }}>{s}</span>
                        ))}
                      </div>
                      <div style={{ marginTop:'auto', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                        <div>
                          <div style={{ fontFamily:"'Barlow Condensed'", fontSize:8, letterSpacing:'2px', color:'rgba(255,255,255,.17)', textTransform:'uppercase', marginBottom:2 }}>Current Bid</div>
                          <div style={{ fontFamily:"'JetBrains Mono'", fontSize:15, fontWeight:500, color:'#D4A847' }}>{formatZAR(listing.currentBid)}</div>
                        </div>
                        <span className="bid-btn" style={{ padding:'7px 13px', fontSize:10, letterSpacing:'1.5px' }}>BID</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}