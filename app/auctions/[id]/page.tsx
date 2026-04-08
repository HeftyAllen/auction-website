'use client'

import { use, useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { listings, categories, formatZAR, getTimeRemaining } from '@/lib/data'
import { cn } from '@/lib/utils'

/* ─── Segmented countdown ─── */
function CountdownTimer({ endTime }: { endTime: Date }) {
  const [time, setTime] = useState(getTimeRemaining(endTime))
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const t = setInterval(() => setTime(getTimeRemaining(endTime)), 1000)
    return () => clearInterval(t)
  }, [endTime])

  const pad = (n: number) => String(n).padStart(2, '0')

  if (!mounted) return (
    <div style={{ display: 'flex', gap: 8 }}>
      {['--', '--', '--'].map((v, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 32, fontWeight: 600, color: 'rgba(255,255,255,.2)', minWidth: 56, textAlign: 'center', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 4, padding: '8px 6px 6px' }}>{v}</div>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 9, letterSpacing: '2px', color: 'rgba(255,255,255,.2)', marginTop: 5, textTransform: 'uppercase' }}>{['HRS','MIN','SEC'][i]}</div>
        </div>
      ))}
    </div>
  )

  if (time.total <= 0) return <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 16, color: 'rgba(255,255,255,.3)', letterSpacing: '2px' }}>AUCTION ENDED</span>

  const isUrgent = time.total < 3_600_000
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
      {[{ val: pad(time.hours), label: 'HRS' }, { val: pad(time.minutes), label: 'MIN' }, { val: pad(time.seconds), label: 'SEC' }].map((unit, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            fontFamily: "'JetBrains Mono',monospace",
            fontSize: 32, fontWeight: 600,
            color: isUrgent ? '#CC0000' : '#fff',
            letterSpacing: '-1px', lineHeight: 1,
            minWidth: 56, textAlign: 'center',
            background: 'rgba(255,255,255,.04)',
            border: `1px solid ${isUrgent ? 'rgba(204,0,0,.3)' : 'rgba(255,255,255,.07)'}`,
            borderRadius: 4, padding: '8px 6px 6px',
            transition: 'color .3s, border-color .3s',
          }}>{unit.val}</div>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 9, letterSpacing: '2px', color: 'rgba(255,255,255,.25)', marginTop: 5, textTransform: 'uppercase' }}>{unit.label}</div>
        </div>
      ))}
    </div>
  )
}

/* ─── Status badge ─── */
function StatusTag({ badge }: { badge: string }) {
  const map: Record<string, { label: string; color: string; bg: string; border: string }> = {
    certified:    { label: '✓ Certified',       color: '#3BB35D', bg: 'rgba(59,179,93,.12)',  border: 'rgba(59,179,93,.25)'  },
    roadworthy:   { label: 'Roadworthy',         color: '#D4A847', bg: 'rgba(212,168,71,.1)',  border: 'rgba(212,168,71,.25)' },
    ready:        { label: 'Ready to Work',      color: '#3BB35D', bg: 'rgba(59,179,93,.12)',  border: 'rgba(59,179,93,.25)'  },
    'needs-repair':{ label: 'Needs Repair',      color: '#E87A2F', bg: 'rgba(232,122,47,.1)',  border: 'rgba(232,122,47,.25)' },
  }
  const c = map[badge] ?? { label: badge, color: 'rgba(255,255,255,.4)', bg: 'rgba(255,255,255,.05)', border: 'rgba(255,255,255,.1)' }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 2, fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
      {c.label}
    </span>
  )
}

/* ─── Page ─── */
export default function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const listing = listings.find(l => l.id === id)
  const [selectedImage, setSelectedImage] = useState(0)
  const [bid, setBid] = useState('')
  const [bidPlaced, setBidPlaced] = useState(false)
  const [isWatching, setIsWatching] = useState(false)

  if (!listing) return (
    <div style={{ background: '#080808', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 24, color: '#fff', marginBottom: 16 }}>Listing not found</h1>
        <Link href="/auctions" style={{ display: 'inline-flex', background: '#CC0000', color: '#fff', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', textDecoration: 'none', padding: '12px 28px', borderRadius: 2 }}>Browse All Auctions</Link>
      </div>
    </div>
  )

  const category = categories.find(c => c.slug === listing.category)
  const related = listings.filter(l => l.category === listing.category && l.id !== listing.id).slice(0, 3)
  const minBid = listing.currentBid + 5000
  const images = listing.images ?? [listing.image]

  const handleBid = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseInt(bid.replace(/\D/g, ''))
    if (amount >= minBid) {
      setBidPlaced(true)
      setTimeout(() => setBidPlaced(false), 2500)
      setBid('')
    }
  }

  const specs: [string, string][] = [
    ['Engine Power',     listing.specs.enginePower],
    ['Operating Weight', listing.specs.operatingWeight],
    ...(listing.specs.bucketCapacity ? [['Bucket Capacity', listing.specs.bucketCapacity] as [string,string]] : []),
    ['Hours Used',       `${listing.hours.toLocaleString()} hrs`],
    ['Year',             listing.year.toString()],
    ['Fuel Type',        listing.fuelType],
    ...(listing.specs.transmission ? [['Transmission', listing.specs.transmission] as [string,string]] : []),
    ...(listing.specs.axleConfig    ? [['Axle Config', listing.specs.axleConfig] as [string,string]] : []),
    ['Last Inspection',  listing.lastInspection],
    ['Condition',        listing.condition],
  ]

  return (
    <div style={{ background: '#080808', minHeight: '100vh', fontFamily: "'Barlow', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');
        @keyframes livePulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(1.7)} }
        @keyframes fadeUp     { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bidSuccess { 0%{transform:scale(.96);opacity:0} 60%{transform:scale(1.02)} 100%{transform:scale(1);opacity:1} }
        .thumb-item { cursor:pointer; border-radius:3px; overflow:hidden; border:2px solid transparent; transition:border-color .2s,opacity .2s; opacity:.55; }
        .thumb-item:hover  { opacity:1; }
        .thumb-item.active { border-color:#CC0000; opacity:1; }
        .bid-input { width:100%; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.1); border-radius:3px; padding:14px 16px; color:#fff; font-family:'Barlow Condensed',sans-serif; font-size:16px; outline:none; transition:border-color .25s; box-sizing:border-box; }
        .bid-input:focus { border-color:rgba(204,0,0,.5); }
        .bid-input::placeholder { color:rgba(255,255,255,.2); }
        .bid-submit { width:100%; background:#CC0000; color:#fff; border:none; border-radius:3px; padding:15px; font-family:'Barlow Condensed',sans-serif; font-size:13px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; cursor:pointer; position:relative; overflow:hidden; transition:background .2s; }
        .bid-submit::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.1); transform:translateX(-100%); transition:transform .25s; }
        .bid-submit:hover::after { transform:translateX(0); }
        .join-btn { display:flex; align-items:center; justify-content:center; gap:10px; width:100%; background:rgba(204,0,0,.12); color:#CC0000; border:1px solid rgba(204,0,0,.35); border-radius:3px; padding:15px; font-family:'Barlow Condensed',sans-serif; font-size:13px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:background .2s,border-color .2s; text-decoration:none; }
        .join-btn:hover { background:rgba(204,0,0,.2); border-color:rgba(204,0,0,.6); }
        .watch-btn { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; background:none; color:rgba(255,255,255,.4); border:1px solid rgba(255,255,255,.1); border-radius:3px; padding:13px; font-family:'Barlow Condensed',sans-serif; font-size:12px; font-weight:600; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:border-color .2s,color .2s; }
        .watch-btn.active { color:#CC0000; border-color:rgba(204,0,0,.35); }
        .watch-btn:hover   { border-color:rgba(255,255,255,.25); color:rgba(255,255,255,.7); }
        .spec-row { display:flex; justify-content:space-between; align-items:center; padding:13px 0; border-bottom:1px solid rgba(255,255,255,.04); }
        .spec-label { font-family:'Barlow Condensed',sans-serif; font-size:11px; letter-spacing:2px; color:rgba(255,255,255,.3); text-transform:uppercase; }
        .spec-val { font-family:'Barlow Condensed',sans-serif; font-size:13px; color:rgba(255,255,255,.75); font-weight:500; text-align:right; }
        .breadcrumb-link { color:rgba(255,255,255,.3); font-size:12px; letter-spacing:1.5px; text-decoration:none; transition:color .2s; font-family:'Barlow Condensed',sans-serif; text-transform:uppercase; }
        .breadcrumb-link:hover { color:rgba(255,255,255,.7); }
        .img-nav-btn { position:absolute; top:50%; transform:translateY(-50%); background:rgba(0,0,0,.6); border:1px solid rgba(255,255,255,.1); border-radius:2px; color:#fff; width:40px; height:40px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:background .2s; z-index:2; }
        .img-nav-btn:hover { background:rgba(0,0,0,.85); }
        .section-title { font-family:'Barlow Condensed',sans-serif; font-size:11px; font-weight:700; letter-spacing:3px; color:rgba(255,255,255,.25); text-transform:uppercase; margin-bottom:18px; }
        .related-card { background:#0d0d0d; border:1px solid rgba(255,255,255,.06); border-radius:3px; overflow:hidden; transition:border-color .3s,transform .3s; text-decoration:none; display:flex; flex-direction:column; }
        .related-card:hover { border-color:rgba(204,0,0,.35); transform:translateY(-2px); }
        .related-card:hover .r-img { transform:scale(1.05); }
        .r-img { transition:transform .5s cubic-bezier(.4,0,.2,1); }
      `}</style>

      {/* BREADCRUMB */}
      <div style={{ background: 'rgba(255,255,255,.02)', borderBottom: '1px solid rgba(255,255,255,.04)', padding: '14px 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/" className="breadcrumb-link">Home</Link>
          <span style={{ color: 'rgba(255,255,255,.15)' }}>/</span>
          <Link href="/auctions" className="breadcrumb-link">Auctions</Link>
          {category && <>
            <span style={{ color: 'rgba(255,255,255,.15)' }}>/</span>
            <Link href={`/${category.slug}`} className="breadcrumb-link">{category.name}</Link>
          </>}
          <span style={{ color: 'rgba(255,255,255,.15)' }}>/</span>
          <span style={{ color: 'rgba(255,255,255,.55)', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, letterSpacing: '1.5px', textTransform: 'uppercase' }}>{listing.title}</span>
        </div>
      </div>

      {/* MAIN GRID */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 48px 80px', animation: 'fadeUp .5s cubic-bezier(.4,0,.2,1)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 56, alignItems: 'start' }}>

          {/* LEFT — Gallery + Specs */}
          <div>
            {/* Main image */}
            <div style={{ position: 'relative', borderRadius: 4, overflow: 'hidden', background: '#111', marginBottom: 12 }}>
              <Image src={images[selectedImage]} alt={listing.title} width={900} height={563} style={{ width: '100%', height: 'auto', aspectRatio: '16/10', objectFit: 'cover', display: 'block', transition: 'opacity .3s' }} priority />
              {listing.status === 'live' && (
                <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 6, background: '#CC0000', padding: '5px 12px', borderRadius: 2 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', animation: 'livePulse 1.4s ease-in-out infinite' }} />
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '2.5px', color: '#fff' }}>LIVE</span>
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button className="img-nav-btn" style={{ left: 12 }} onClick={() => setSelectedImage(i => (i - 1 + images.length) % images.length)} aria-label="Previous">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                  <button className="img-nav-btn" style={{ right: 12 }} onClick={() => setSelectedImage(i => (i + 1) % images.length)} aria-label="Next">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                  <div style={{ position: 'absolute', bottom: 16, right: 16, background: 'rgba(0,0,0,.65)', padding: '4px 10px', borderRadius: 2, fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(255,255,255,.6)' }}>{selectedImage + 1} / {images.length}</div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 48 }}>
                {images.map((img: string, i: number) => (
                  <div key={i} className={`thumb-item${selectedImage === i ? ' active' : ''}`} onClick={() => setSelectedImage(i)} style={{ width: 100, height: 64, flexShrink: 0 }}>
                    <Image src={img} alt="" width={100} height={64} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </div>
                ))}
              </div>
            )}

            {/* Specs */}
            <div className="section-title">Equipment Specifications</div>
            {specs.map(([label, val]) => (
              <div key={label} className="spec-row">
                <span className="spec-label">{label}</span>
                <span className="spec-val capitalize">{val}</span>
              </div>
            ))}

            {/* Compatible With */}
            {listing.compatibleWith && listing.compatibleWith.length > 0 && (
              <div style={{ marginTop: 40 }}>
                <div className="section-title">Compatible With</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {listing.compatibleWith.map((item: string) => (
                    <span key={item} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, letterSpacing: '1.5px', color: 'rgba(255,255,255,.4)', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 2, padding: '5px 10px' }}>{item}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {listing.description && (
              <div style={{ marginTop: 40 }}>
                <div className="section-title">Description</div>
                <p style={{ color: 'rgba(255,255,255,.45)', lineHeight: 1.8, fontSize: 14, margin: 0 }}>{listing.description}</p>
              </div>
            )}

            {/* Seller */}
            <div style={{ marginTop: 40 }}>
              <div className="section-title">Seller Information</div>
              <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,.06)', borderRadius: 3, padding: '20px 24px' }}>
                {[['Name', listing.seller.name], ['Rating', `★ ${listing.seller.rating}`], ['Location', listing.seller.location]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,.04)' }}>
                    <span className="spec-label">{k}</span>
                    <span className="spec-val">{v}</span>
                  </div>
                ))}
                <div style={{ height: 120, background: 'rgba(255,255,255,.02)', borderRadius: 2, marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, letterSpacing: '2px', color: 'rgba(255,255,255,.15)', textTransform: 'uppercase' }}>Map — {listing.province}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Bid Panel */}
          <div style={{ position: 'sticky', top: 88 }}>
            {/* Badges */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
              {listing.badges.map((b: string) => <StatusTag key={b} badge={b} />)}
            </div>

            <h1 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 34, fontWeight: 700, color: '#fff', letterSpacing: '.5px', lineHeight: 1.1, margin: '0 0 16px' }}>{listing.title}</h1>

            <div style={{ display: 'flex', gap: 20, marginBottom: 28, flexWrap: 'wrap' }}>
              {[listing.province, listing.condition, listing.fuelType].map(label => (
                <span key={label} style={{ color: 'rgba(255,255,255,.4)', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, letterSpacing: '1.5px', textTransform: 'uppercase' }}>{label}</span>
              ))}
            </div>

            <div style={{ height: 1, background: 'rgba(255,255,255,.05)', marginBottom: 28 }} />

            {/* Timer */}
            {listing.status !== 'closed' && (
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, letterSpacing: '2.5px', color: 'rgba(255,255,255,.3)', textTransform: 'uppercase' }}>Auction Ends In</span>
                </div>
                <CountdownTimer endTime={listing.endTime} />
              </div>
            )}

            <div style={{ height: 1, background: 'rgba(255,255,255,.05)', marginBottom: 28 }} />

            {/* Current bid */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, letterSpacing: '3px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 10 }}>Current Bid</div>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 42, fontWeight: 600, color: '#D4A847', letterSpacing: '-1px', lineHeight: 1 }}>{formatZAR(listing.currentBid)}</div>
              {listing.bidCount > 0 && <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, color: 'rgba(255,255,255,.25)', letterSpacing: '1px', marginTop: 8 }}>{listing.bidCount} bids placed</div>}
            </div>

            {listing.status === 'live' && (
              <>
                <Link href={`/auctions/${listing.id}/live`} className="join-btn" style={{ marginBottom: 12 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#CC0000', animation: 'livePulse 1.4s ease-in-out infinite' }} />
                  Join Live Auction
                </Link>
                <form onSubmit={handleBid} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                  <input className="bid-input" type="text" placeholder={`Enter bid (min ${formatZAR(minBid)})`} value={bid} onChange={e => setBid(e.target.value)} />
                  <button type="submit" className="bid-submit" style={bidPlaced ? { animation: 'bidSuccess .4s cubic-bezier(.4,0,.2,1)' } : {}}>
                    {bidPlaced ? '✓ Bid Placed' : 'Place Bid'}
                  </button>
                </form>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, color: 'rgba(255,255,255,.2)', letterSpacing: '1px', marginBottom: 16, textAlign: 'center' }}>
                  Minimum increment: R 5,000 &nbsp;·&nbsp; 5% buyer&apos;s premium applies
                </div>
              </>
            )}

            <button
              className={`watch-btn${isWatching ? ' active' : ''}`}
              onClick={() => setIsWatching(!isWatching)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={isWatching ? '#CC0000' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              {isWatching ? 'Watching' : 'Watch Item'}
            </button>

            <div style={{ height: 1, background: 'rgba(255,255,255,.04)', margin: '24px 0' }} />

            {/* Trust indicators */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Certified Inspection', 'Full mechanical assessment completed'],
                ['Secure Payment', 'EFT — payment within 48 hrs'],
                ['Delivery Available', 'Partner logistics nationwide'],
              ].map(([title, desc]) => (
                <div key={title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(59,179,93,.12)', border: '1px solid rgba(59,179,93,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3BB35D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.65)', letterSpacing: '.5px' }}>{title}</div>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 11, color: 'rgba(255,255,255,.25)', marginTop: 1 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RELATED */}
        {related.length > 0 && (
          <div style={{ marginTop: 80 }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 24 }}>Related Listings</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {related.map(item => (
                <Link key={item.id} href={`/auctions/${item.id}`} className="related-card">
                  <div style={{ position: 'relative', paddingBottom: '60%', overflow: 'hidden', background: '#111' }}>
                    <Image src={item.image} alt={item.title} fill className="r-img" style={{ objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '14px 16px 16px' }}>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 600, color: '#fff', lineHeight: 1.25, marginBottom: 8 }}>{item.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 16, fontWeight: 500, color: '#D4A847' }}>{formatZAR(item.currentBid)}</div>
                      <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, color: '#CC0000', letterSpacing: '2px', fontWeight: 700 }}>VIEW →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
