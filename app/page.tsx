'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { ArrowRight, ArrowUpRight, Clock, MapPin, Gauge, ChevronRight } from 'lucide-react'
import { listings, categories, formatZAR, getTimeRemaining } from '@/lib/data'

/* ─── Live Countdown ─── */
function useCountdown(endTime: Date) {
  const [time, setTime] = useState(getTimeRemaining(endTime))
  useEffect(() => {
    const t = setInterval(() => setTime(getTimeRemaining(endTime)), 1000)
    return () => clearInterval(t)
  }, [endTime])
  return time
}

/* ─── Intersection observer hook ─── */
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, inView }
}

/* ─── Ticker Item ─── */
function TickerItem({ listing }: { listing: (typeof listings)[0] }) {
  const time = useCountdown(listing.endTime)
  return (
    <Link
      href={`/auctions/${listing.id}`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 28,
        padding: '0 52px',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        whiteSpace: 'nowrap', textDecoration: 'none', cursor: 'pointer',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#CC0000', display: 'inline-block', animation: 'blinkDot 1.4s infinite' }} />
        <span style={{ color: '#CC0000', fontSize: 9, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, letterSpacing: '2.5px' }}>LIVE</span>
      </span>
      <span style={{ color: '#aaa', fontSize: 12, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 500, letterSpacing: '0.4px' }}>
        {listing.title.length > 44 ? listing.title.slice(0, 44) + '…' : listing.title}
      </span>
      <span style={{ color: '#F5A623', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 500 }}>
        {formatZAR(listing.currentBid)}
      </span>
      <span style={{ color: '#333', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, letterSpacing: '0.5px' }}>
        {String(time.hours).padStart(2, '0')}:{String(time.minutes).padStart(2, '0')}:{String(time.seconds).padStart(2, '0')}
      </span>
    </Link>
  )
}

/* ─── Auction Card ─── */
function AuctionCard({ listing, delay = 0 }: { listing: (typeof listings)[0]; delay?: number }) {
  const time = useCountdown(listing.endTime)
  const [hovered, setHovered] = useState(false)
  const { ref, inView } = useInView(0.1)
  const isUrgent = time.hours < 2

  const badgeMeta: Record<string, { bg: string; color: string; label: string }> = {
    certified:      { bg: 'rgba(59,130,246,0.15)',  color: '#60a5fa', label: 'Certified' },
    roadworthy:     { bg: 'rgba(245,166,35,0.15)',  color: '#F5A623', label: 'Roadworthy' },
    ready:          { bg: 'rgba(34,197,94,0.15)',   color: '#4ade80', label: 'Ready' },
    'needs-repair': { bg: 'rgba(239,68,68,0.15)',   color: '#f87171', label: 'Needs Repair' },
  }

  return (
    <div
      ref={ref}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s cubic-bezier(0.4,0,0.2,1) ${delay}s, transform 0.6s cubic-bezier(0.4,0,0.2,1) ${delay}s`,
      }}
    >
      <Link
        href={`/auctions/${listing.id}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'block', textDecoration: 'none',
          background: '#0c0c0c',
          border: `1px solid ${hovered ? 'rgba(204,0,0,0.45)' : 'rgba(255,255,255,0.055)'}`,
          borderRadius: 3,
          overflow: 'hidden',
          transition: 'border-color 0.3s, transform 0.35s cubic-bezier(0.4,0,0.2,1), box-shadow 0.35s',
          transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
          boxShadow: hovered ? '0 24px 48px rgba(0,0,0,0.55), 0 0 0 1px rgba(204,0,0,0.08)' : '0 4px 12px rgba(0,0,0,0.4)',
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', aspectRatio: '16/10', background: '#111', overflow: 'hidden' }}>
          <Image
            src={listing.image}
            alt={listing.title}
            fill
            style={{
              objectFit: 'cover',
              transition: 'transform 0.55s cubic-bezier(0.4,0,0.2,1)',
              transform: hovered ? 'scale(1.07)' : 'scale(1)',
            }}
          />
          {/* Gradient */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)' }} />
          {/* Red tint on hover */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(204,0,0,0.06)', opacity: hovered ? 1 : 0, transition: 'opacity 0.35s' }} />

          {/* Top badges */}
          <div style={{ position: 'absolute', top: 13, left: 13, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {listing.status === 'live' && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: '#CC0000', color: '#fff',
                fontSize: 9, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, letterSpacing: '2px',
                padding: '4px 9px', borderRadius: 2,
              }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#fff', animation: 'blinkDot 1.4s infinite', display: 'inline-block' }} />
                LIVE
              </span>
            )}
            {listing.badges.slice(0, 2).map(b => {
              const m = badgeMeta[b]
              if (!m) return null
              return (
                <span key={b} style={{
                  background: m.bg, color: m.color,
                  fontSize: 9, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, letterSpacing: '1.5px',
                  padding: '4px 8px', borderRadius: 2, border: `1px solid ${m.color}28`,
                }}>{m.label}</span>
              )
            })}
          </div>

          {/* Timer chip */}
          <div style={{ position: 'absolute', bottom: 12, right: 13 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              color: isUrgent ? '#ff4444' : '#666',
              fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
              padding: '4px 9px', borderRadius: 2,
              border: isUrgent ? '1px solid rgba(255,68,68,0.3)' : '1px solid rgba(255,255,255,0.06)',
            }}>
              <Clock size={10} />
              {String(time.hours).padStart(2, '0')}:{String(time.minutes).padStart(2, '0')}:{String(time.seconds).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 11 }}>
            <p style={{
              color: '#ddd', fontFamily: 'Barlow Condensed, sans-serif',
              fontWeight: 600, fontSize: 15, letterSpacing: '0.3px', lineHeight: 1.3, margin: 0, flex: 1,
            }}>{listing.title}</p>
            <ArrowUpRight size={15}
              style={{ flexShrink: 0, marginTop: 2, transition: 'color 0.2s, transform 0.2s', color: hovered ? '#CC0000' : '#222', transform: hovered ? 'translate(2px,-2px)' : 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#333', fontSize: 11, fontFamily: 'Barlow, sans-serif' }}>
              <MapPin size={9} />{listing.province}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#333', fontSize: 11, fontFamily: 'Barlow, sans-serif' }}>
              <Gauge size={9} />{listing.hours.toLocaleString()} hrs
            </span>
            <span style={{ color: '#2a2a2a', fontSize: 11, fontFamily: 'Barlow, sans-serif' }}>{listing.year}</span>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#2a2a2a', fontSize: 9, fontFamily: 'Barlow Condensed, sans-serif', letterSpacing: '1.8px', margin: '0 0 3px', textTransform: 'uppercase' }}>Current Bid</p>
              <p style={{ color: '#F5A623', fontFamily: 'JetBrains Mono, monospace', fontSize: 20, fontWeight: 500, margin: 0, letterSpacing: '0.5px' }}>
                {formatZAR(listing.currentBid)}
              </p>
            </div>
            <div style={{
              background: hovered ? '#CC0000' : 'transparent',
              border: '1px solid',
              borderColor: hovered ? '#CC0000' : 'rgba(255,255,255,0.09)',
              color: hovered ? '#fff' : '#555',
              fontSize: 10, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, letterSpacing: '2px',
              padding: '9px 17px', borderRadius: 2,
              transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
              textTransform: 'uppercase',
            }}>
              Place Bid
            </div>
          </div>
        </div>
      </Link>
    </div>
  )
}

/* ─── Category Images ─── */
const catImages: Record<string, string> = {
  earthmoving: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/vbn%20muyt-ywaonuoYhk2sDZMJN0Jwv4QQseeqev.jpeg',
  vehicles:    'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pexels-vadym-alyekseyenko-137433856-36656998-lyi00apl7kZ3yag9BjeytqK201qXZM.jpg',
  lifting:     'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/download%20%281%29-BNezFeyVmrThakDBhOccgGpKSsrEYi.jpeg',
  attachments: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/nmjhgfd-TTqDeNK80DVoJeMgJbCRjFh5BrDG9G.jpeg',
}

/* ─── Section Reveal Wrapper ─── */
function Reveal({ children, delay = 0, style = {} }: { children: React.ReactNode; delay?: number; style?: React.CSSProperties }) {
  const { ref, inView } = useInView(0.15)
  return (
    <div
      ref={ref}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(32px)',
        transition: `opacity 0.7s cubic-bezier(0.4,0,0.2,1) ${delay}s, transform 0.7s cubic-bezier(0.4,0,0.2,1) ${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/* ─── HOME PAGE ─── */
export default function HomePage() {
  const liveListings = listings.filter(l => l.status === 'live')
  const featured = liveListings.slice(0, 6)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        @keyframes blinkDot   { 0%,100%{opacity:1} 50%{opacity:0.15} }
        @keyframes ticker      { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes heroWord1   { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroWord2   { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroSub     { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroCtas    { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroPill    { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes eyebrow     { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes accentLine  { from{width:0} to{width:28px} }
        @keyframes scrollFade  { from{opacity:0} to{opacity:1} }
        @keyframes countUp     { from{transform:translateY(100%);opacity:0} to{transform:translateY(0);opacity:1} }

        .hero-eyebrow  { animation: eyebrow  0.7s cubic-bezier(0.4,0,0.2,1) 0.15s both; }
        .hero-line1    { animation: heroWord1 0.8s cubic-bezier(0.4,0,0.2,1) 0.3s  both; }
        .hero-line2    { animation: heroWord2 0.8s cubic-bezier(0.4,0,0.2,1) 0.45s both; }
        .hero-sub      { animation: heroSub   0.8s cubic-bezier(0.4,0,0.2,1) 0.6s  both; }
        .hero-ctas     { animation: heroCtas  0.8s cubic-bezier(0.4,0,0.2,1) 0.75s both; }
        .hero-pill     { animation: heroPill  0.8s cubic-bezier(0.4,0,0.2,1) 0.9s  both; }
        .hero-scroll   { animation: scrollFade 1s ease 1.2s both; }

        .ticker-track { display: inline-flex; animation: ticker 55s linear infinite; will-change: transform; }
        .ticker-track:hover { animation-play-state: paused; }

        /* Cat card hover system */
        .cat-card .cat-img-inner { transition: transform 0.65s cubic-bezier(0.4,0,0.2,1); }
        .cat-card:hover .cat-img-inner { transform: scale(1.09) !important; }
        .cat-card .cat-hover-tint { opacity: 0; transition: opacity 0.4s; }
        .cat-card:hover .cat-hover-tint { opacity: 1; }
        .cat-card .cat-body { transition: transform 0.45s cubic-bezier(0.4,0,0.2,1); }
        .cat-card:hover .cat-body { transform: translateY(-10px); }
        .cat-card .cat-cta-row { opacity: 0; transform: translateX(-10px); transition: opacity 0.3s 0.06s, transform 0.3s 0.06s; }
        .cat-card:hover .cat-cta-row { opacity: 1; transform: translateX(0); }

        .primary-cta {
          position: relative; overflow: hidden;
          display: inline-flex; align-items: center; gap: 12;
          background: #CC0000; color: #fff;
          font-family: 'Barlow Condensed', sans-serif; font-weight: 700;
          font-size: 13px; letter-spacing: 2.5px; text-transform: uppercase;
          text-decoration: none; padding: 16px 36px; border-radius: 2px;
          transition: background 0.2s;
        }
        .primary-cta::after {
          content: ''; position: absolute; inset: 0;
          background: rgba(255,255,255,0.12); transform: translateX(-100%);
          transition: transform 0.35s cubic-bezier(0.4,0,0.2,1);
        }
        .primary-cta:hover::after { transform: translateX(0); }

        .ghost-cta {
          display: inline-flex; align-items: center; gap: 8;
          color: rgba(255,255,255,0.4);
          font-family: 'Barlow Condensed', sans-serif; font-weight: 500;
          font-size: 13px; letter-spacing: 2px; text-transform: uppercase;
          text-decoration: none; padding: 16px 0; transition: color 0.2s;
        }
        .ghost-cta:hover { color: rgba(255,255,255,0.75); }

        .view-all-link {
          display: flex; align-items: center; gap: 6;
          color: #2a2a2a; font-family: 'Barlow Condensed', sans-serif;
          font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
          text-decoration: none; padding-bottom: 4px;
          border-bottom: 1px solid #181818; transition: color 0.2s, border-color 0.2s;
        }
        .view-all-link:hover { color: #666; border-color: #333; }

        .trust-badge-card {
          border-radius: 3px; padding: 24px 20px;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), border-color 0.3s;
        }
        .trust-badge-card:hover { transform: translateY(-4px); }

        .verify-btn {
          display: inline-flex; align-items: center; gap: 10;
          border: 1px solid #CC0000; color: #CC0000;
          font-family: 'Barlow Condensed', sans-serif; font-weight: 700;
          font-size: 12px; letter-spacing: 2.5px; text-transform: uppercase;
          text-decoration: none; padding: 13px 28px; border-radius: 2px;
          position: relative; overflow: hidden; transition: color 0.25s;
        }
        .verify-btn::before {
          content: ''; position: absolute; inset: 0; background: #CC0000;
          transform: translateX(-100%); transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); z-index: 0;
        }
        .verify-btn:hover { color: #fff; }
        .verify-btn:hover::before { transform: translateX(0); }
        .verify-btn span { position: relative; z-index: 1; }

        .see-all-btn {
          display: inline-flex; align-items: center; gap: 12;
          border: 1px solid rgba(255,255,255,0.08); color: #444;
          font-family: 'Barlow Condensed', sans-serif; font-weight: 600;
          font-size: 12px; letter-spacing: 2.5px; text-transform: uppercase;
          text-decoration: none; padding: 15px 40px; border-radius: 2px;
          transition: border-color 0.25s, color 0.25s;
        }
        .see-all-btn:hover { border-color: rgba(255,255,255,0.2); color: #888; }

        .cta-list-btn {
          display: inline-flex; align-items: center; gap: 10;
          border: 1px solid rgba(255,255,255,0.25); color: rgba(255,255,255,0.7);
          font-family: 'Barlow Condensed', sans-serif; font-weight: 600;
          font-size: 13px; letter-spacing: 2.5px; text-transform: uppercase;
          text-decoration: none; padding: 15px 28px; border-radius: 2px;
          transition: border-color 0.25s, color 0.25s;
        }
        .cta-list-btn:hover { border-color: rgba(255,255,255,0.5); color: #fff; }

        .cta-start-btn {
          display: inline-flex; align-items: center; gap: 10;
          background: #fff; color: #CC0000;
          font-family: 'Barlow Condensed', sans-serif; font-weight: 800;
          font-size: 13px; letter-spacing: 2.5px; text-transform: uppercase;
          text-decoration: none; padding: 15px 36px; border-radius: 2px;
          position: relative; overflow: hidden; transition: background 0.25s;
        }
        .cta-start-btn::after {
          content: ''; position: absolute; inset: 0;
          background: rgba(204,0,0,0.08); transform: translateX(-100%);
          transition: transform 0.3s;
        }
        .cta-start-btn:hover::after { transform: translateX(0); }

        /* Responsive */
        @media (max-width: 1100px) {
          .cats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cats-grid > a:nth-child(1),
          .cats-grid > a:nth-child(4) { height: 380px !important; }
          .trust-cols { grid-template-columns: 1fr !important; gap: 48px !important; }
          .steps-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cta-flex { flex-direction: column !important; align-items: flex-start !important; }
        }
        @media (max-width: 768px) {
          .hero-pad { padding: 0 24px !important; }
          .sec-pad { padding-left: 24px !important; padding-right: 24px !important; }
          .auctions-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .trust-badges-grid { grid-template-columns: 1fr 1fr !important; }
          .hero-h { font-size: clamp(56px, 14vw, 110px) !important; }
          .cta-btns { flex-direction: column !important; align-items: flex-start !important; }
        }
        @media (max-width: 480px) {
          .hero-pad { padding: 0 20px !important; }
          .sec-pad { padding-left: 20px !important; padding-right: 20px !important; }
          .cats-grid { grid-template-columns: 1fr !important; }
          .steps-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .trust-badges-grid { grid-template-columns: 1fr !important; }
          .hero-h { font-size: clamp(52px, 16vw, 90px) !important; }
        }
      `}</style>

      {/* ═══════════════════════════════════════════════
          HERO
      ═══════════════════════════════════════════════ */}
      <section style={{ position: 'relative', height: '100vh', minHeight: 680, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>

        {/* Video Background */}
        <video
          autoPlay muted loop playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          poster="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-04-05%20at%2009.23.07%20%281%29-P9DgwKBa51zIpx5K2T7kQkO2vaHczU.jpeg"
        >
          <source src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/15107636_compressed-YhJvBo0lgU6fVX04KRXKT7UynMGKRR.mp4" type="video/mp4" />
        </video>

        {/* Layered overlays for cinematic depth */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(112deg, rgba(0,0,0,0.97) 0%, rgba(0,0,0,0.72) 48%, rgba(0,0,0,0.18) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #050505 0%, transparent 38%)' }} />
        {/* Red atmospheric bleed from left */}
        <div style={{ position: 'absolute', left: 0, top: '10%', width: '45%', height: '80%', background: 'radial-gradient(ellipse at 0% 50%, rgba(204,0,0,0.1) 0%, transparent 65%)', pointerEvents: 'none' }} />

        {/* Left red accent stripe */}
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: 'linear-gradient(to bottom, transparent 0%, #CC0000 20%, #CC0000 80%, transparent 100%)' }} />

        {/* Content */}
        <div className="hero-pad" style={{ position: 'relative', width: '100%', maxWidth: 1280, margin: '0 auto', padding: '0 48px' }}>

          {/* Eyebrow */}
          <div className="hero-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 34 }}>
            <div style={{ width: 28, height: 1.5, background: '#CC0000' }} />
            <span style={{ color: '#CC0000', fontSize: 10, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase' }}>
              South Africa's No.1 Platform
            </span>
          </div>

          {/* Headline */}
          <h1
            className="hero-line1 hero-h"
            style={{
              margin: '0 0 4px', padding: 0,
              fontFamily: 'Bebas Neue, sans-serif',
              fontSize: 'clamp(70px, 10vw, 140px)',
              lineHeight: 0.87,
              letterSpacing: '2px',
              color: '#fff',
              fontWeight: 400,
            }}
          >
            Africa's Premier
          </h1>
          <h1
            className="hero-line2 hero-h"
            style={{
              margin: '0 0 44px', padding: 0,
              fontFamily: 'Bebas Neue, sans-serif',
              fontSize: 'clamp(70px, 10vw, 140px)',
              lineHeight: 0.87,
              letterSpacing: '2px',
              color: '#CC0000',
              fontWeight: 400,
            }}
          >
            Heavy Equipment
          </h1>

          {/* Subtitle */}
          <p
            className="hero-sub"
            style={{
              margin: '0 0 52px',
              color: 'rgba(255,255,255,0.4)',
              fontFamily: 'Barlow, sans-serif',
              fontWeight: 300,
              fontSize: 16,
              letterSpacing: '0.2px',
              maxWidth: 400,
              lineHeight: 1.8,
            }}
          >
            Bid on excavators, cranes, dump trucks & more — direct from SA's top operators across all 9 provinces.
          </p>

          {/* CTAs */}
          <div className="hero-ctas cta-btns" style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/auctions" className="primary-cta">
              Browse Auctions <ArrowRight size={15} />
            </Link>
            <Link href="/how-it-works" className="ghost-cta">
              How It Works <ChevronRight size={13} />
            </Link>
          </div>

          {/* Live pill */}
          <div
            className="hero-pill"
            style={{
              marginTop: 68,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 2,
              padding: '12px 22px',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#CC0000', animation: 'blinkDot 1.4s infinite', display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: '#777', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 12, letterSpacing: '1px' }}>
              <span style={{ color: '#F5A623', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>{liveListings.length}</span>
              <span style={{ marginLeft: 6 }}>auctions live right now</span>
            </span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="hero-scroll"
          style={{
            position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            opacity: scrolled ? 0 : 1, transition: 'opacity 0.4s',
          }}
        >
          <span style={{ color: '#222', fontSize: 9, fontFamily: 'Barlow Condensed, sans-serif', letterSpacing: '3px', textTransform: 'uppercase' }}>Scroll</span>
          <div style={{ width: 1, height: 44, background: 'linear-gradient(to bottom, #282828, transparent)' }} />
        </div>
      </section>


      {/* ═══════════════════════════════════════════════
          LIVE TICKER
      ═══════════════════════════════════════════════ */}
      <div style={{
        background: '#060606',
        borderTop: '1px solid rgba(204,0,0,0.18)',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        overflow: 'hidden', height: 42, display: 'flex', alignItems: 'center',
      }}>
        {/* Label tab */}
        <div style={{
          flexShrink: 0, background: '#CC0000', height: '100%',
          display: 'flex', alignItems: 'center', padding: '0 24px', gap: 8, zIndex: 2,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff', animation: 'blinkDot 1.4s infinite', display: 'inline-block' }} />
          <span style={{ color: '#fff', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '2.5px', whiteSpace: 'nowrap' }}>LIVE AUCTIONS</span>
        </div>
        {/* Scroll track */}
        <div style={{ overflow: 'hidden', flex: 1 }}>
          <div className="ticker-track">
            {[...liveListings, ...liveListings].map((l, i) => (
              <TickerItem key={`${l.id}-${i}`} listing={l} />
            ))}
          </div>
        </div>
      </div>


      {/* ═══════════════════════════════════════════════
          STATS BAR
      ═══════════════════════════════════════════════ */}
      <div style={{ background: '#090909', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div
          className="stats-grid sec-pad"
          style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}
        >
          {[
            { value: '10,000+', label: 'Registered Buyers' },
            { value: 'R 2B+',   label: 'Equipment Sold' },
            { value: '500+',    label: 'Auctions Completed' },
            { value: '9',       label: 'Provinces Covered' },
          ].map((s, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{
                padding: '34px 0',
                paddingLeft: i > 0 ? 40 : 0,
                borderRight: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              }}>
                <p style={{
                  margin: '0 0 7px',
                  fontFamily: 'Bebas Neue, sans-serif',
                  fontSize: 42, color: '#F5A623', letterSpacing: '1px', lineHeight: 1,
                }}>{s.value}</p>
                <p style={{ margin: 0, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 400, fontSize: 10, color: '#2a2a2a', letterSpacing: '2.5px', textTransform: 'uppercase' }}>{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>


      {/* ═══════════════════════════════════════════════
          CATEGORIES
      ═══════════════════════════════════════════════ */}
      <section style={{ background: '#060606', padding: '104px 0' }}>
        <div className="sec-pad" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px' }}>

          <Reveal>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 52, flexWrap: 'wrap', gap: 20 }}>
              <div>
                <p style={{ margin: '0 0 11px', color: '#CC0000', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase' }}>What We Auction</p>
                <h2 style={{ margin: 0, fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(38px, 5vw, 54px)', color: '#fff', letterSpacing: '1.5px', fontWeight: 400 }}>Browse Categories</h2>
              </div>
              <Link href="/auctions" className="view-all-link">
                All Listings <ArrowRight size={12} />
              </Link>
            </div>
          </Reveal>

          <div className="cats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 3 }}>
            {categories.map((cat, i) => (
              <Link
                key={cat.slug}
                href={`/${cat.slug}`}
                className="cat-card"
                style={{
                  position: 'relative',
                  height: i === 0 || i === 3 ? 520 : 420,
                  display: 'block', textDecoration: 'none', overflow: 'hidden', borderRadius: 2,
                }}
              >
                {/* Image */}
                <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                  <Image
                    src={catImages[cat.slug]}
                    alt={cat.name}
                    fill
                    className="cat-img-inner"
                    style={{ objectFit: 'cover' }}
                  />
                </div>

                {/* Base gradient */}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.05) 100%)' }} />
                {/* Hover red tint */}
                <div className="cat-hover-tint" style={{ position: 'absolute', inset: 0, background: 'rgba(204,0,0,0.16)' }} />

                {/* Category content */}
                <div className="cat-body" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '26px 22px' }}>
                  <p style={{ margin: '0 0 5px', color: '#F5A623', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase' }}>
                    {cat.count} Listings
                  </p>
                  <p style={{ margin: '0 0 9px', fontFamily: 'Bebas Neue, sans-serif', fontSize: 34, color: '#fff', letterSpacing: '1.5px', fontWeight: 400, lineHeight: 1 }}>
                    {cat.name.toUpperCase()}
                  </p>
                  <p style={{ margin: '0 0 16px', color: 'rgba(255,255,255,0.3)', fontFamily: 'Barlow, sans-serif', fontSize: 12, fontWeight: 300, lineHeight: 1.65 }}>
                    {cat.description}
                  </p>
                  <div className="cat-cta-row" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#CC0000', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 11, letterSpacing: '2.5px', fontWeight: 700, textTransform: 'uppercase' }}>
                    Browse <ArrowRight size={11} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════════
          FEATURED AUCTIONS
      ═══════════════════════════════════════════════ */}
      <section style={{ background: '#080808', padding: '104px 0', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <div className="sec-pad" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px' }}>

          <Reveal>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 52, flexWrap: 'wrap', gap: 20 }}>
              <div>
                <p style={{ margin: '0 0 11px', color: '#CC0000', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase' }}>Bidding Now</p>
                <h2 style={{ margin: 0, fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(38px, 5vw, 54px)', color: '#fff', letterSpacing: '1.5px', fontWeight: 400 }}>Featured Auctions</h2>
              </div>
              <Link href="/auctions" className="view-all-link">
                View All <ArrowRight size={12} />
              </Link>
            </div>
          </Reveal>

          <div
            className="auctions-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}
          >
            {featured.map((l, i) => (
              <AuctionCard key={l.id} listing={l} delay={i * 0.07} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 64 }}>
            <Reveal delay={0.1}>
              <Link href="/auctions" className="see-all-btn">
                See All {liveListings.length} Live Auctions <ArrowRight size={13} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════════
          WHY TITAN / TRUST
      ═══════════════════════════════════════════════ */}
      <section style={{ background: '#060606', padding: '104px 0', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <div className="sec-pad" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px' }}>
          <div className="trust-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 88, alignItems: 'center' }}>

            {/* Left */}
            <Reveal>
              <div>
                <p style={{ margin: '0 0 14px', color: '#CC0000', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase' }}>Why Titan</p>
                <h2 style={{ margin: '0 0 28px', fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(50px, 5vw, 68px)', color: '#fff', lineHeight: 0.88, letterSpacing: '1.5px', fontWeight: 400 }}>
                  Quality<br />Assured<br /><span style={{ color: '#F5A623' }}>Equipment</span>
                </h2>
                <p style={{ margin: '0 0 44px', color: '#333', fontFamily: 'Barlow, sans-serif', fontWeight: 300, fontSize: 14, lineHeight: 1.85, maxWidth: 360 }}>
                  Every listing on Titan Auctions is verified by our in-house team. We badge each item so you know exactly what you're bidding on before placing a single rand.
                </p>
                <Link href="/how-it-works" className="verify-btn">
                  <span>How We Verify</span>
                  <span><ArrowRight size={12} /></span>
                </Link>
              </div>
            </Reveal>

            {/* Right — badge cards */}
            <div className="trust-badges-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Certified',         desc: 'Passed rigorous quality inspection by certified technicians.', color: '#60a5fa', bg: 'rgba(59,130,246,0.06)',  border: 'rgba(59,130,246,0.15)'  },
                { label: 'Roadworthy',        desc: 'Valid SA roadworthy certificate. Meets all legal requirements.', color: '#F5A623', bg: 'rgba(245,166,35,0.06)', border: 'rgba(245,166,35,0.15)'  },
                { label: 'Ready to Work',     desc: 'Operational and deployable immediately after purchase.', color: '#4ade80', bg: 'rgba(34,197,94,0.06)',   border: 'rgba(34,197,94,0.15)'   },
                { label: 'Recently Serviced', desc: 'Full service completed within the last 90 days.', color: '#c084fc', bg: 'rgba(192,132,252,0.06)', border: 'rgba(192,132,252,0.15)' },
              ].map((b, i) => (
                <Reveal key={b.label} delay={i * 0.06}>
                  <div
                    className="trust-badge-card"
                    style={{ background: b.bg, border: `1px solid ${b.border}` }}
                  >
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${b.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                      <div style={{ width: 9, height: 9, borderRadius: '50%', background: b.color }} />
                    </div>
                    <p style={{ margin: '0 0 8px', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '1.8px', color: b.color, textTransform: 'uppercase' }}>{b.label}</p>
                    <p style={{ margin: 0, fontFamily: 'Barlow, sans-serif', fontWeight: 300, fontSize: 12, color: '#2e2e2e', lineHeight: 1.7 }}>{b.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════ */}
      <section style={{ background: '#080808', padding: '104px 0', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <div className="sec-pad" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 48px' }}>

          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 76 }}>
              <p style={{ margin: '0 0 13px', color: '#CC0000', fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase' }}>The Process</p>
              <h2 style={{ margin: '0 0 16px', fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(38px, 5vw, 54px)', color: '#fff', letterSpacing: '1.5px', fontWeight: 400 }}>Bid. Win. Own. Delivered.</h2>
              <p style={{ margin: 0, color: '#222', fontFamily: 'Barlow, sans-serif', fontWeight: 300, fontSize: 14, letterSpacing: '0.3px' }}>Start bidding on heavy equipment in 4 simple steps</p>
            </div>
          </Reveal>

          <div className="steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {[
              { num: '01', title: 'Register',       desc: 'Create your free account. Verify your ID and get approved in under 24 hours.' },
              { num: '02', title: 'Browse & Filter', desc: 'Filter by province, brand, hours, price. Find exactly what your site needs.' },
              { num: '03', title: 'Place Your Bid', desc: 'Bid in real-time on live auctions. Get outbid alerts instantly via SMS.' },
              { num: '04', title: 'Win & Collect',  desc: 'Pay via EFT. Arrange delivery or collection directly with the seller.' },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <div style={{
                  padding: '44px 36px',
                  borderRight: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  borderTop: `2px solid ${i === 0 ? '#CC0000' : 'rgba(255,255,255,0.04)'}`,
                }}>
                  <p style={{ margin: '0 0 28px', fontFamily: 'Bebas Neue, sans-serif', fontSize: 60, color: 'rgba(255,255,255,0.035)', letterSpacing: '2px', lineHeight: 1 }}>{s.num}</p>
                  <h3 style={{ margin: '0 0 14px', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: 17, color: '#ccc', letterSpacing: '0.5px' }}>{s.title}</h3>
                  <p style={{ margin: 0, fontFamily: 'Barlow, sans-serif', fontWeight: 300, fontSize: 13, color: '#2a2a2a', lineHeight: 1.8 }}>{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════════
          CTA BAND
      ═══════════════════════════════════════════════ */}
      <section style={{ background: '#CC0000', padding: '76px 0', position: 'relative', overflow: 'hidden' }}>
        {/* Subtle diagonal texture */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 9px)',
        }} />
        {/* Right side atmospheric highlight */}
        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '40%', background: 'linear-gradient(to left, rgba(255,255,255,0.04), transparent)', pointerEvents: 'none' }} />

        <div
          className="cta-flex sec-pad"
          style={{
            maxWidth: 1280, margin: '0 auto', padding: '0 48px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 48, position: 'relative',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 12px', fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(34px, 4vw, 50px)', color: '#fff', letterSpacing: '1.5px', fontWeight: 400 }}>
              Ready to Bid on Your Next Machine?
            </h2>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontFamily: 'Barlow, sans-serif', fontWeight: 300, fontSize: 14, letterSpacing: '0.2px' }}>
              {liveListings.length} live auctions running right now across South Africa.
            </p>
          </div>

          <div className="cta-btns" style={{ display: 'flex', gap: 14, flexShrink: 0, flexWrap: 'wrap' }}>
            <Link href="/auctions" className="cta-start-btn">
              Start Bidding <ArrowRight size={14} />
            </Link>
            <Link href="/contact" className="cta-list-btn">
              List Equipment
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}