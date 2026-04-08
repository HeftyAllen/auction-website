'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Clock, MapPin, Gauge, ArrowRight, Calendar } from 'lucide-react'
import { useEffect, useState } from 'react'
import { type Listing, formatZAR, getTimeRemaining } from '@/lib/data'

function CountdownTimer({ endTime }: { endTime: Date }) {
  const [time, setTime] = useState(getTimeRemaining(endTime))
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const t = setInterval(() => setTime(getTimeRemaining(endTime)), 1000)
    return () => clearInterval(t)
  }, [endTime])

  if (!mounted) return <span style={{ fontFamily: 'JetBrains Mono, monospace', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>--:--:--</span>
  if (time.total <= 0) return <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#666', fontSize: 12 }}>ENDED</span>

  const isUrgent = time.total < 3_600_000
  return (
    <span style={{
      fontFamily: 'JetBrains Mono, monospace',
      fontWeight: 500,
      color: isUrgent ? '#CC0000' : 'rgba(255,255,255,0.65)',
      fontSize: 12,
      letterSpacing: '0.5px',
    }}>
      {String(time.hours).padStart(2, '0')}:{String(time.minutes).padStart(2, '0')}:{String(time.seconds).padStart(2, '0')}
    </span>
  )
}

const STATUS_CONFIG = {
  live:     { label: 'LIVE',     bg: '#CC0000',              text: '#fff',              dot: true  },
  upcoming: { label: 'UPCOMING', bg: 'rgba(212,168,71,0.15)', text: '#D4A847',           dot: false },
  closed:   { label: 'CLOSED',   bg: 'rgba(255,255,255,0.06)',text: 'rgba(255,255,255,0.35)', dot: false },
}

export function ListingCard({
  listing,
  view = 'grid',
  lotNumber,
}: {
  listing: Listing
  view?: 'grid' | 'list'
  lotNumber?: number
}) {
  const status = STATUS_CONFIG[listing.status] ?? STATUS_CONFIG.closed

  /* ─── LIST VIEW ─── */
  if (view === 'list') {
    return (
      <>
        <style>{`
          .lot-list-card {
            display: flex;
            background: #0c0c0c;
            border: 1px solid rgba(255,255,255,0.055);
            border-radius: 3px;
            overflow: hidden;
            transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
            text-decoration: none;
          }
          .lot-list-card:hover {
            border-color: rgba(204,0,0,0.45);
            transform: translateY(-1px);
            box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(204,0,0,0.1);
          }
          .lot-list-card:hover .lot-list-img { transform: scale(1.04); }
          .lot-list-img { transition: transform 0.4s cubic-bezier(0.4,0,0.2,1); }
          .lot-list-bid-btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #CC0000;
            color: #fff;
            font-family: 'Barlow Condensed', sans-serif;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            padding: 9px 18px;
            border-radius: 2px;
            text-decoration: none;
            position: relative;
            overflow: hidden;
            flex-shrink: 0;
            transition: background 0.2s;
          }
          .lot-list-bid-btn::after {
            content: '';
            position: absolute;
            inset: 0;
            background: rgba(255,255,255,0.1);
            transform: translateX(-100%);
            transition: transform 0.25s;
          }
          .lot-list-bid-btn:hover::after { transform: translateX(0); }
          @media (max-width: 640px) { .lot-list-card { flex-direction: column; } .lot-img-wrap { width: 100% !important; height: 200px !important; } }
        `}</style>
        <Link href={`/auctions/${listing.id}`} className="lot-list-card">
          <div className="lot-img-wrap" style={{ position: 'relative', width: 260, height: 'auto', flexShrink: 0, overflow: 'hidden' }}>
            <Image src={listing.image} alt={listing.title} fill className="lot-list-img" style={{ objectFit: 'cover' }} />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to right, transparent 60%, #0c0c0c)',
            }} />
            {lotNumber && (
              <div style={{
                position: 'absolute', top: 10, left: 10,
                fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
                letterSpacing: '1.5px', color: 'rgba(255,255,255,0.4)',
              }}>
                LOT #{String(lotNumber).padStart(3, '0')}
              </div>
            )}
          </div>
          <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: status.bg, color: status.text,
                fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10,
                fontWeight: 700, letterSpacing: '2px',
                padding: '3px 8px', borderRadius: 2,
              }}>
                {status.dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff', animation: 'livePulse 1.4s ease-in-out infinite' }} />}
                {status.label}
              </span>
              <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, letterSpacing: '2px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase' }}>
                {listing.brand}
              </span>
            </div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 18, fontWeight: 600, color: '#fff', letterSpacing: '0.5px', lineHeight: 1.2 }}>
              {listing.title}
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {[
                { icon: <Calendar size={11} />, val: listing.year },
                { icon: <Gauge size={11} />,    val: `${listing.hours.toLocaleString()} hrs` },
                { icon: <MapPin size={11} />,   val: listing.province },
              ].map((s, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'Barlow Condensed, sans-serif', fontSize: 11, letterSpacing: '1.5px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>
                  {s.icon}{s.val}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 9, letterSpacing: '2.5px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', marginBottom: 3 }}>Current Bid</div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 22, fontWeight: 500, color: '#D4A847', letterSpacing: '-0.5px' }}>
                  {formatZAR(listing.currentBid)}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={11} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <CountdownTimer endTime={listing.endTime} />
                </div>
                <span className="lot-list-bid-btn">
                  BID NOW <ArrowRight size={11} />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </>
    )
  }

  /* ─── GRID VIEW ─── */
  return (
    <>
      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(1.6); }
        }
        .lot-card {
          background: #0c0c0c;
          border: 1px solid rgba(255,255,255,0.055);
          border-radius: 3px;
          overflow: hidden;
          text-decoration: none;
          display: block;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
          position: relative;
        }
        .lot-card:hover {
          border-color: rgba(204,0,0,0.5);
          transform: translateY(-3px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(204,0,0,0.08), inset 0 0 0 1px rgba(204,0,0,0.04);
        }
        .lot-card:hover .lot-img-inner { transform: scale(1.05); }
        .lot-img-inner { transition: transform 0.5s cubic-bezier(0.4,0,0.2,1); }
        .lot-bid-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #CC0000;
          color: #fff;
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          padding: 8px 14px;
          border-radius: 2px;
          border: none;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: background 0.2s;
          text-decoration: none;
        }
        .lot-bid-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.12);
          transform: translateX(-100%);
          transition: transform 0.25s;
        }
        .lot-card:hover .lot-bid-btn::after { transform: translateX(0); }
      `}</style>
      <Link href={`/auctions/${listing.id}`} className="lot-card">
        {/* Image */}
        <div style={{ position: 'relative', width: '100%', paddingBottom: '62%', overflow: 'hidden', background: '#141414' }}>
          <Image
            src={listing.image}
            alt={listing.title}
            fill
            className="lot-img-inner"
            style={{ objectFit: 'cover' }}
          />
          {/* Bottom gradient */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', background: 'linear-gradient(to top, rgba(12,12,12,0.9), transparent)' }} />

          {/* Status badge */}
          <div style={{ position: 'absolute', top: 12, left: 12 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: status.bg, color: status.text,
              fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10,
              fontWeight: 700, letterSpacing: '2px',
              padding: '3px 8px', borderRadius: 2,
            }}>
              {status.dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff', animation: 'livePulse 1.4s ease-in-out infinite' }} />}
              {status.label}
            </span>
          </div>

          {/* Lot number */}
          {lotNumber && (
            <div style={{
              position: 'absolute', top: 12, right: 12,
              fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
              letterSpacing: '1.5px', color: 'rgba(255,255,255,0.35)',
              background: 'rgba(0,0,0,0.5)', padding: '3px 7px', borderRadius: 2,
            }}>
              #{String(lotNumber).padStart(3, '0')}
            </div>
          )}

          {/* Brand in bottom-left of image */}
          <div style={{
            position: 'absolute', bottom: 10, left: 12,
            fontFamily: 'Bebas Neue, sans-serif', fontSize: 13,
            letterSpacing: '3px', color: 'rgba(255,255,255,0.5)',
          }}>
            {listing.brand}
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 16px 16px' }}>
          {/* Title */}
          <div style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            fontSize: 15,
            fontWeight: 600,
            color: '#fff',
            letterSpacing: '0.3px',
            lineHeight: 1.25,
            marginBottom: 10,
            minHeight: '2.5em',
          }}>
            {listing.title}
          </div>

          {/* Specs row */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {[
              listing.year.toString(),
              `${listing.hours.toLocaleString()} HRS`,
              listing.province.toUpperCase().slice(0, 3),
            ].map((s, i) => (
              <span key={i} style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 9,
                letterSpacing: '1px',
                color: 'rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                padding: '3px 7px',
                borderRadius: 2,
              }}>
                {s}
              </span>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 12 }} />

          {/* Bid + timer + button */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <div style={{
                fontFamily: 'Barlow Condensed, sans-serif',
                fontSize: 9,
                letterSpacing: '2.5px',
                color: 'rgba(255,255,255,0.25)',
                textTransform: 'uppercase',
                marginBottom: 2,
              }}>
                Current Bid
              </div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 18,
                fontWeight: 500,
                color: '#D4A847',
                letterSpacing: '-0.5px',
                lineHeight: 1,
              }}>
                {formatZAR(listing.currentBid)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5 }}>
                <Clock size={9} style={{ color: 'rgba(255,255,255,0.25)', flexShrink: 0 }} />
                <CountdownTimer endTime={listing.endTime} />
              </div>
            </div>
            <span className="lot-bid-btn">
              BID <ArrowRight size={10} />
            </span>
          </div>
        </div>
      </Link>
    </>
  )
}