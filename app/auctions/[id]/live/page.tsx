'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowLeft, Users, Gavel, TrendingUp, Zap, AlertTriangle, CheckCircle2, Volume2, VolumeX, Eye, EyeOff, ChevronLeft, ChevronRight, Shield } from 'lucide-react'
import { listings } from '@/lib/data'
import { cn } from '@/lib/utils'

function formatZAR(amount: number) { return `R ${amount.toLocaleString('en-ZA')}` }
function generateBuyerId() {
  const cities = ['CPT', 'JHB', 'DBN', 'PTA', 'PE', 'BFN', 'NLP', 'KIM']
  return `${cities[Math.floor(Math.random() * cities.length)]}_${Math.floor(Math.random() * 900) + 100}`
}

interface Bid { id: string; buyerId: string; amount: number; timestamp: Date; isYourBid: boolean }

export default function LiveBiddingPage() {
  const params = useParams()
  const listing = listings.find(l => l.id === params.id as string)

  const [currentBid, setCurrentBid]       = useState(listing?.currentBid ?? 0)
  const [leadingBuyer, setLeadingBuyer]   = useState(() => generateBuyerId())
  const [yourBuyerId]                      = useState(() => `YOU_${Math.floor(Math.random() * 900) + 100}`)
  const [bidAmount, setBidAmount]          = useState('')
  const [bids, setBids]                    = useState<Bid[]>([])
  const [timeLeft, setTimeLeft]            = useState({ hours: 0, minutes: 0, seconds: 0 })
  const [isWatching, setIsWatching]        = useState(false)
  const [activeBidders, setActiveBidders]  = useState(() => Math.floor(Math.random() * 20) + 8)
  const [selectedImage, setSelectedImage]  = useState(0)
  const [isOutbidFlash, setIsOutbidFlash]  = useState(false)
  const [soundEnabled, setSoundEnabled]    = useState(true)
  const [isYouLeading, setIsYouLeading]    = useState(false)
  const [bidHistory, setBidHistory]        = useState<number[]>([])
  const [showConfirm, setShowConfirm]      = useState(false)
  const [pendingBid, setPendingBid]        = useState(0)

  const feedRef = useRef<HTMLDivElement>(null)
  const minIncrement = 5000

  /* Init bids */
  useEffect(() => {
    if (!listing) return
    const initial: Bid[] = [
      { id: '1', buyerId: leadingBuyer,       amount: listing.currentBid,       timestamp: new Date(Date.now() - 60000),  isYourBid: false },
      { id: '2', buyerId: generateBuyerId(),  amount: listing.currentBid - 10000, timestamp: new Date(Date.now() - 120000), isYourBid: false },
      { id: '3', buyerId: generateBuyerId(),  amount: listing.currentBid - 25000, timestamp: new Date(Date.now() - 180000), isYourBid: false },
    ]
    setBids(initial)
    setBidHistory([listing.currentBid - 25000, listing.currentBid - 10000, listing.currentBid])
  }, []) // eslint-disable-line

  /* Timer */
  useEffect(() => {
    if (!listing) return
    const endTime = listing.endTime.getTime()
    const tick = () => {
      const diff = Math.max(0, endTime - Date.now())
      setTimeLeft({ hours: Math.floor(diff / 3600000), minutes: Math.floor((diff % 3600000) / 60000), seconds: Math.floor((diff % 60000) / 1000) })
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [listing])

  /* Rival bids */
  useEffect(() => {
    if (!listing) return
    const scheduleNext = (): ReturnType<typeof setTimeout> => setTimeout(() => {
      if (isYouLeading || Math.random() > 0.3) {
        const buyerId  = generateBuyerId()
        const amount   = currentBid + minIncrement + Math.floor(Math.random() * 3) * 5000
        setBids(p => [{ id: Date.now().toString(), buyerId, amount, timestamp: new Date(), isYourBid: false }, ...p])
        setCurrentBid(amount)
        setLeadingBuyer(buyerId)
        setBidHistory(p => [...p, amount])
        setActiveBidders(p => Math.min(50, p + Math.floor(Math.random() * 3)))
        if (isYouLeading) {
          setIsYouLeading(false)
          setIsOutbidFlash(true)
          setTimeout(() => setIsOutbidFlash(false), 600)
          toast.error("You've been outbid!", { description: `${buyerId} bid ${formatZAR(amount)}`, icon: <AlertTriangle className="w-5 h-5" /> })
        }
      }
      scheduleNext()
    }, Math.random() * 12000 + 8000)
    const t = scheduleNext()
    return () => clearTimeout(t)
  }, [listing, currentBid, isYouLeading]) // eslint-disable-line

  const placeBid = useCallback((amount: number) => {
    if (amount < currentBid + minIncrement) {
      toast.error('Bid too low', { description: `Minimum bid is ${formatZAR(currentBid + minIncrement)}` })
      return
    }
    setBids(p => [{ id: Date.now().toString(), buyerId: yourBuyerId, amount, timestamp: new Date(), isYourBid: true }, ...p])
    setCurrentBid(amount)
    setLeadingBuyer(yourBuyerId)
    setIsYouLeading(true)
    setBidAmount('')
    setBidHistory(p => [...p, amount])
    setShowConfirm(false)
    toast.success('You are leading!', { description: `Your bid: ${formatZAR(amount)}`, icon: <CheckCircle2 className="w-5 h-5" /> })
  }, [currentBid, yourBuyerId])

  const handleBidSubmit = () => {
    const amount = parseInt(bidAmount.replace(/\D/g, ''))
    if (isNaN(amount)) { toast.error('Please enter a valid amount'); return }
    setPendingBid(amount); setShowConfirm(true)
  }
  const quickBid = (inc: number) => { setPendingBid(currentBid + inc); setShowConfirm(true) }

  if (!listing) return (
    <div style={{ background: '#080808', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, marginBottom: 16 }}>Listing not found</h1>
        <Link href="/auctions" style={{ background: '#CC0000', color: '#fff', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', textDecoration: 'none', padding: '12px 28px', borderRadius: 2 }}>Back to Auctions</Link>
      </div>
    </div>
  )

  const images = listing.images ?? [listing.image]
  const isUrgent = timeLeft.hours === 0 && timeLeft.minutes < 10
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div style={{ background: isOutbidFlash ? 'rgba(180,0,0,.08)' : '#080808', minHeight: '100vh', fontFamily: "'Barlow', sans-serif", transition: 'background .3s' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');
        @keyframes livePulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(1.7)} }
        @keyframes slideIn    { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes urgentPulse{ 0%,100%{opacity:1} 50%{opacity:.55} }

        .live-bar { position:sticky; top:0; z-index:90; background:rgba(6,6,6,.97); border-bottom:1px solid rgba(255,255,255,.06); backdrop-filter:blur(20px); }
        .live-bar-inner { max-width:1440px; margin:0 auto; padding:0 32px; height:54px; display:flex; align-items:center; justify-content:space-between; }

        .bid-panel-block { background:#0d0d0d; border:1px solid rgba(255,255,255,.07); border-radius:3px; padding:20px 22px; }

        .quick-bid { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.09); border-radius:2px; padding:9px 12px; color:rgba(255,255,255,.55); font-family:'Barlow Condensed',sans-serif; font-size:12px; font-weight:700; letter-spacing:1.5px; cursor:pointer; transition:background .2s,color .2s,border-color .2s; }
        .quick-bid:hover { background:rgba(204,0,0,.1); border-color:rgba(204,0,0,.3); color:#CC0000; }

        .bid-input-live { flex:1; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); border-radius:3px; padding:13px 16px; color:#fff; font-family:'JetBrains Mono',monospace; font-size:16px; fontWeight:600; outline:none; transition:border-color .25s; }
        .bid-input-live:focus { border-color:rgba(204,0,0,.5); }
        .bid-input-live::placeholder { color:rgba(255,255,255,.2); font-size:13px; }
        .bid-submit-live { background:#CC0000; color:#fff; border:none; border-radius:3px; padding:13px 22px; font-family:'Barlow Condensed',sans-serif; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer; display:flex; align-items:center; gap:6px; position:relative; overflow:hidden; transition:background .2s; white-space:nowrap; }
        .bid-submit-live::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.1); transform:translateX(-100%); transition:transform .25s; }
        .bid-submit-live:hover::after { transform:translateX(0); }

        .feed-row { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); transition:background .2s; }
        .feed-row:last-child { border-bottom:none; }
        .feed-row.new   { background:rgba(212,168,71,.06); border-left:3px solid #D4A847; animation:slideIn .3s cubic-bezier(.4,0,.2,1); }
        .feed-row.yours { background:rgba(59,179,93,.06);  border-left:3px solid #3BB35D; }

        .img-nav { position:absolute; top:50%; transform:translateY(-50%); background:rgba(0,0,0,.65); border:1px solid rgba(255,255,255,.1); border-radius:2px; color:#fff; width:38px; height:38px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:background .2s; z-index:2; }
        .img-nav:hover { background:rgba(0,0,0,.9); }

        .thumb-l { cursor:pointer; border-radius:2px; overflow:hidden; border:2px solid transparent; transition:border-color .2s,opacity .2s; opacity:.5; }
        .thumb-l:hover { opacity:.85; }
        .thumb-l.active { border-color:#CC0000; opacity:1; }

        .confirm-overlay { position:fixed; inset:0; z-index:200; background:rgba(0,0,0,.7); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; }
        .confirm-box { background:#111; border:1px solid rgba(255,255,255,.1); border-radius:4px; padding:36px 32px; width:100%; max-width:400px; }

        .watch-btn-live { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; background:none; color:rgba(255,255,255,.4); border:1px solid rgba(255,255,255,.1); border-radius:3px; padding:12px; font-family:'Barlow Condensed',sans-serif; font-size:12px; font-weight:600; letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:all .2s; }
        .watch-btn-live.on { color:#CC0000; border-color:rgba(204,0,0,.3); }
        .watch-btn-live:hover { border-color:rgba(255,255,255,.25); color:rgba(255,255,255,.7); }

        .bar-chart-col { flex:1; background:rgba(212,168,71,.25); border-radius:2px 2px 0 0; transition:height .4s cubic-bezier(.4,0,.2,1); min-height:4px; }
        .bar-chart-col:hover { background:rgba(212,168,71,.45); }
      `}</style>

      {/* ─── LIVE BAR — replaces the layout navbar for this immersive view ─── */}
      <div className="live-bar">
        <div style={{ height: 2, background: 'linear-gradient(to right,#CC0000,#800000)' }} />
        <div className="live-bar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link href={`/auctions/${listing.id}`} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,.45)', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', textDecoration: 'none', transition: 'color .2s' }}>
              <ArrowLeft size={14} /> Exit Live
            </Link>
            <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,.1)' }} />
            <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, letterSpacing: '3px', color: '#fff' }}>TITAN</span>
            <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, letterSpacing: '3px', color: '#CC0000' }}>AUCTIONS</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(204,0,0,.12)', border: '1px solid rgba(204,0,0,.3)', padding: '5px 14px', borderRadius: 2 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#CC0000', animation: 'livePulse 1.2s ease-in-out infinite' }} />
            <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '2.5px', color: '#CC0000' }}>LIVE AUCTION</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={13} color="rgba(255,255,255,.3)" />
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: 'rgba(255,255,255,.45)' }}>{activeBidders} active</span>
            </div>
            <button onClick={() => setSoundEnabled(!soundEnabled)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,.35)', cursor: 'pointer', padding: 4, display: 'flex' }}>
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* ─── BID CONFIRM MODAL ─── */}
      {showConfirm && (
        <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: 'rgba(255,255,255,.3)', textTransform: 'uppercase', marginBottom: 16 }}>Confirm Bid</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 40, fontWeight: 600, color: '#D4A847', letterSpacing: '-1px', marginBottom: 8 }}>{formatZAR(pendingBid)}</div>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, color: 'rgba(255,255,255,.3)', marginBottom: 28 }}>5% buyer&apos;s premium applies · minimum increment R 5,000</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => placeBid(pendingBid)} style={{ flex: 1, background: '#CC0000', color: '#fff', border: 'none', borderRadius: 3, padding: '14px', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer' }}>
                Confirm Bid
              </button>
              <button onClick={() => setShowConfirm(false)} style={{ flex: 1, background: 'none', color: 'rgba(255,255,255,.4)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 3, padding: '14px', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MAIN LAYOUT ─── */}
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '24px 32px 64px', display: 'grid', gridTemplateColumns: '1fr 420px', gap: 28 }}>

        {/* LEFT — image + info + chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Image */}
          <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,.07)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden' }}>
              <Image src={images[selectedImage] ?? listing.image} alt={listing.title} fill style={{ objectFit: 'cover' }} priority />
              <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 8 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#CC0000', padding: '4px 10px', borderRadius: 2, fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '2.5px', color: '#fff' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff', animation: 'livePulse 1.2s ease-in-out infinite' }} /> LIVE
                </span>
                {listing.badges.includes('certified') && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(59,179,93,.15)', border: '1px solid rgba(59,179,93,.3)', padding: '4px 10px', borderRadius: 2, fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '2px', color: '#3BB35D' }}>
                    <Shield size={10} /> CERTIFIED
                  </span>
                )}
              </div>
              {images.length > 1 && <>
                <button className="img-nav" style={{ left: 10 }} onClick={() => setSelectedImage(i => (i - 1 + images.length) % images.length)}><ChevronLeft size={16} /></button>
                <button className="img-nav" style={{ right: 10 }} onClick={() => setSelectedImage(i => (i + 1) % images.length)}><ChevronRight size={16} /></button>
                <div style={{ position: 'absolute', bottom: 12, right: 14, fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(255,255,255,.55)', background: 'rgba(0,0,0,.6)', padding: '3px 8px', borderRadius: 2 }}>{selectedImage + 1} / {images.length}</div>
              </>}
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 6, padding: '10px 14px', background: 'rgba(255,255,255,.02)' }}>
                {images.map((img: string, i: number) => (
                  <div key={i} className={`thumb-l${selectedImage === i ? ' active' : ''}`} onClick={() => setSelectedImage(i)} style={{ width: 64, height: 42, flexShrink: 0 }}>
                    <Image src={img} alt="" width={64} height={42} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Title + quick specs */}
          <div className="bid-panel-block">
            <h1 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '.3px', margin: '0 0 14px', lineHeight: 1.15 }}>{listing.title}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {[listing.province, `${listing.hours.toLocaleString()} hrs`, listing.fuelType, listing.condition === 'used' ? 'Used — Good' : 'Refurbished'].map(v => (
                <span key={v} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, letterSpacing: '1.5px', color: 'rgba(255,255,255,.4)', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 2, padding: '4px 9px', textTransform: 'uppercase' }}>{v}</span>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,.05)' }}>
              {[['Engine', listing.specs.enginePower], ['Weight', listing.specs.operatingWeight], ['Hours', `${listing.hours.toLocaleString()} hrs`], ['Inspection', listing.lastInspection]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 9, letterSpacing: '2px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.7)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bid activity chart */}
          <div className="bid-panel-block">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <TrendingUp size={14} color="#D4A847" />
              <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '2.5px', color: 'rgba(255,255,255,.35)', textTransform: 'uppercase' }}>Bid Activity</span>
              <span style={{ marginLeft: 'auto', fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(255,255,255,.25)' }}>{bids.length} bids</span>
            </div>
            <div style={{ height: 56, display: 'flex', alignItems: 'flex-end', gap: 3 }}>
              {bidHistory.slice(-16).map((b, i, arr) => {
                const max = Math.max(...arr); const min = Math.min(...arr); const range = max - min || 1
                return <div key={i} className="bar-chart-col" style={{ height: `${Math.max(8, ((b - min) / range) * 100)}%` }} />
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: 'rgba(255,255,255,.2)' }}>{formatZAR(Math.min(...bidHistory))}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: '#D4A847' }}>{formatZAR(Math.max(...bidHistory))}</span>
            </div>
          </div>
        </div>

        {/* RIGHT — bidding controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Timer */}
          <div className="bid-panel-block" style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '3.5px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 16 }}>Auction Ends In</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 8, animation: isUrgent ? 'urgentPulse 1s ease-in-out infinite' : 'none' }}>
              {[{ val: pad(timeLeft.hours), label: 'HRS' }, { val: pad(timeLeft.minutes), label: 'MIN' }, { val: pad(timeLeft.seconds), label: 'SEC' }].map((u, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 52, fontWeight: 700, color: isUrgent ? '#CC0000' : '#fff', letterSpacing: '-2px', lineHeight: 1, minWidth: 72, textAlign: 'center', background: 'rgba(255,255,255,.04)', border: `1px solid ${isUrgent ? 'rgba(204,0,0,.3)' : 'rgba(255,255,255,.07)'}`, borderRadius: 4, padding: '8px 4px 6px', transition: 'color .3s, border-color .3s' }}>{u.val}</div>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 9, letterSpacing: '2px', color: 'rgba(255,255,255,.25)', marginTop: 6, textTransform: 'uppercase' }}>{u.label}</div>
                </div>
              ))}
            </div>
            {isUrgent && <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, color: '#CC0000', letterSpacing: '2px', marginTop: 14, animation: 'urgentPulse 1s ease-in-out infinite' }}>ENDING SOON — BID NOW</div>}
          </div>

          {/* Current bid + status */}
          <div className="bid-panel-block">
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, letterSpacing: '3px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 10 }}>Current Bid</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 42, fontWeight: 700, color: '#D4A847', letterSpacing: '-1.5px', lineHeight: 1, marginBottom: 10 }}>{formatZAR(currentBid)}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, color: 'rgba(255,255,255,.3)', letterSpacing: '1px' }}>Leading:</span>
              <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, color: isYouLeading ? '#3BB35D' : 'rgba(255,255,255,.55)', letterSpacing: '1px' }}>
                {isYouLeading ? 'YOU! 🏆' : `Buyer #${leadingBuyer}`}
              </span>
            </div>
            {/* Quick bids */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[5000, 10000, 25000].map(inc => (
                <button key={inc} className="quick-bid" onClick={() => quickBid(inc)}>+R {(inc / 1000)}k</button>
              ))}
            </div>
          </div>

          {/* Bid input */}
          <div className="bid-panel-block">
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                className="bid-input-live"
                type="text"
                placeholder={`Min: ${formatZAR(currentBid + minIncrement)}`}
                value={bidAmount}
                onChange={e => setBidAmount(e.target.value.replace(/\D/g, ''))}
                onKeyDown={e => e.key === 'Enter' && handleBidSubmit()}
              />
              <button className="bid-submit-live" onClick={handleBidSubmit}>
                <Gavel size={14} /> BID
              </button>
            </div>
            <button className={`watch-btn-live${isWatching ? ' on' : ''}`} onClick={() => setIsWatching(!isWatching)}>
              {isWatching ? <><EyeOff size={13} /> Watching</> : <><Eye size={13} /> Watch Item</>}
            </button>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, color: 'rgba(255,255,255,.2)', letterSpacing: '1px', marginTop: 10, textAlign: 'center' }}>
              Min increment: R 5,000 &nbsp;·&nbsp; Your ID: #{yourBuyerId}
            </div>
          </div>

          {/* Live feed */}
          <div className="bid-panel-block" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Zap size={13} color="#D4A847" />
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '2px', color: 'rgba(255,255,255,.55)', textTransform: 'uppercase' }}>Live Feed</span>
              </div>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(255,255,255,.25)' }}>{bids.length} bids</span>
            </div>
            <div ref={feedRef} style={{ maxHeight: 280, overflowY: 'auto' }}>
              {bids.map((bid, idx) => (
                <div key={bid.id} className={cn('feed-row', idx === 0 && !bid.isYourBid && 'new', bid.isYourBid && 'yours')}>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 700, color: bid.isYourBid ? '#3BB35D' : 'rgba(255,255,255,.65)', letterSpacing: '.5px' }}>
                      {bid.isYourBid ? 'YOU' : `Buyer #${bid.buyerId}`}
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: 'rgba(255,255,255,.25)', marginTop: 2 }}>
                      {bid.timestamp.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600, color: bid.isYourBid ? '#3BB35D' : '#D4A847' }}>
                    {formatZAR(bid.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
