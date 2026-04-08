'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Menu, X, ChevronRight } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/auctions', label: 'Auctions' },
  { href: '/earthmoving', label: 'Categories' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/contact', label: 'Contact' },
  
]

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileMenuOpen])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');

        .nav-link {
          position: relative;
          color: rgba(255,255,255,0.45);
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          text-decoration: none;
          padding: 6px 0;
          transition: color 0.25s ease;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: #CC0000;
          transition: width 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        .nav-link:hover { color: #fff; }
        .nav-link:hover::after { width: 100%; }

        .list-link {
          color: rgba(255,255,255,0.4);
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          text-decoration: none;
          transition: color 0.25s;
        }
        .list-link:hover { color: rgba(255,255,255,0.8); }

        .signin-btn {
          display: inline-flex;
          align-items: center;
          background: #CC0000;
          color: #fff;
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          text-decoration: none;
          padding: 9px 22px;
          border-radius: 2px;
          position: relative;
          overflow: hidden;
          transition: background 0.2s;
        }
        .signin-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.1);
          transform: translateX(-100%);
          transition: transform 0.3s;
        }
        .signin-btn:hover::after { transform: translateX(0); }

        .mobile-overlay {
          position: fixed;
          inset: 0;
          z-index: 98;
          background: #060606;
          padding: 0 28px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          transition: opacity 0.35s cubic-bezier(0.4,0,0.2,1), transform 0.35s cubic-bezier(0.4,0,0.2,1);
        }
        .mobile-overlay.open  { opacity: 1; transform: translateY(0);   pointer-events: all; }
        .mobile-overlay.closed{ opacity: 0; transform: translateY(-16px); pointer-events: none; }

        @keyframes mobileSlide {
          from { opacity: 0; transform: translateX(-20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .mobile-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(32px, 6vw, 44px);
          letter-spacing: 2px;
          color: rgba(255,255,255,0.5);
          text-decoration: none;
          padding: 18px 0;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          transition: color 0.2s;
          animation: mobileSlide 0.4s cubic-bezier(0.4,0,0.2,1) both;
        }
        .mobile-link:hover { color: #fff; }
        .mobile-link .mobile-arrow { color: #1a1a1a; transition: color 0.2s, transform 0.2s; }
        .mobile-link:hover .mobile-arrow { color: #CC0000; transform: translateX(6px); }

        .mobile-btn {
          display: none;
          background: none;
          border: none;
          color: #fff;
          cursor: pointer;
          padding: 6px;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }

        @media (max-width: 900px) {
          .desktop-nav, .desktop-actions { display: none !important; }
          .mobile-btn { display: flex !important; }
          .nav-inner { padding: 0 24px !important; }
        }
        @media (max-width: 480px) {
          .nav-inner { padding: 0 20px !important; }
        }
      `}</style>

      <header style={{
        position: 'fixed',
        top: 0, left: 0, width: '100%',
        zIndex: 100,
        transition: 'background 0.4s cubic-bezier(0.4,0,0.2,1), border-color 0.4s, backdrop-filter 0.4s',
        background: scrolled ? 'rgba(6,6,6,0.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
      }}>
        {/* Red accent line */}
        <div style={{ height: 2, background: 'linear-gradient(to right, #CC0000 0%, #990000 100%)' }} />

        <nav className="nav-inner" style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 48px',
          height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'baseline' }}>
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 24, letterSpacing: '3px', color: '#fff', lineHeight: 1 }}>TITAN</span>
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 24, letterSpacing: '3px', color: '#CC0000', lineHeight: 1, marginLeft: 7 }}>AUCTIONS</span>
          </Link>

          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 38 }}>
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="nav-link">{link.label}</Link>
            ))}
          </div>

          <div className="desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Link href="/list" className="list-link">List Equipment</Link>
            <Link href="/login" className="signin-btn">Sign In</Link>
          </div>

          <button className="mobile-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div className={`mobile-overlay ${mobileMenuOpen ? 'open' : 'closed'}`}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#CC0000' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 66, display: 'flex', alignItems: 'center', padding: '2px 28px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'baseline' }} onClick={() => setMobileMenuOpen(false)}>
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, letterSpacing: '3px', color: '#fff' }}>TITAN</span>
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, letterSpacing: '3px', color: '#CC0000', marginLeft: 6 }}>AUCTIONS</span>
          </Link>
          <button onClick={() => setMobileMenuOpen(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 6 }}>
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>

        <div style={{ marginTop: 20 }}>
          {navLinks.map((link, i) => (
            <Link key={link.href} href={link.href} className="mobile-link"
              style={{ animationDelay: `${i * 0.06}s` }}
              onClick={() => setMobileMenuOpen(false)}>
              {link.label}
              <ChevronRight size={18} className="mobile-arrow" />
            </Link>
          ))}
        </div>

        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 12, animation: 'mobileSlide 0.4s 0.32s both' }}>
          <Link href="/list" onClick={() => setMobileMenuOpen(false)} style={{
            display: 'block', textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)',
            fontFamily: 'Barlow Condensed, sans-serif', fontSize: 13, fontWeight: 600, letterSpacing: '2px',
            textTransform: 'uppercase', textDecoration: 'none', padding: '15px 20px', borderRadius: 2,
          }}>List Equipment</Link>
          <Link href="/login" onClick={() => setMobileMenuOpen(false)} style={{
            display: 'block', textAlign: 'center',
            background: '#CC0000', color: '#fff',
            fontFamily: 'Barlow Condensed, sans-serif', fontSize: 13, fontWeight: 700, letterSpacing: '2px',
            textTransform: 'uppercase', textDecoration: 'none', padding: '15px 20px', borderRadius: 2,
          }}>Sign In</Link>
        </div>

        <p style={{ position: 'absolute', bottom: 32, left: 28, margin: 0, fontFamily: 'Barlow Condensed, sans-serif', fontSize: 10, letterSpacing: '2px', color: '#1a1a1a', textTransform: 'uppercase' }}>
          South Africa&#39;s Premier Auction Platform
        </p>
      </div>
    </>
  )
}
