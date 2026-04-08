'use client'

import Link from 'next/link'
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin, ArrowRight, Gavel } from 'lucide-react'

const categoryLinks = [
  { href: '/earthmoving', label: 'Earthmoving' },
  { href: '/vehicles', label: 'Construction Vehicles' },
  { href: '/lifting', label: 'Lifting Equipment' },
  { href: '/attachments', label: 'Attachments' },
]

const quickLinks = [
  { href: '/auctions', label: 'Browse Auctions' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/contact', label: 'Contact Us' },
]

const socialLinks = [
  { href: '#', icon: Facebook, label: 'Facebook' },
  { href: '#', icon: Twitter, label: 'Twitter' },
  { href: '#', icon: Linkedin, label: 'LinkedIn' },
  { href: '#', icon: Instagram, label: 'Instagram' },
]

export function Footer() {
  return (
    <footer className="relative bg-background overflow-hidden">

      {/* Top red accent bar */}
      <div className="h-[3px] w-full" style={{ background: 'linear-gradient(90deg, transparent, #CC0000 40%, #CC0000 60%, transparent)' }} />

      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Watermark */}
      <div className="absolute bottom-0 right-0 select-none pointer-events-none overflow-hidden leading-none">
        <span className="text-[160px] font-black tracking-tighter" style={{ color: 'rgba(255,255,255,0.025)', fontFamily: 'Georgia, serif' }}>
          TITAN
        </span>
      </div>

      <div className="relative container mx-auto px-6 pt-16 pb-8">

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-14">

          {/* Brand */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 flex items-center justify-center rounded-sm shrink-0 transition-opacity group-hover:opacity-80" style={{ background: '#CC0000' }}>
                <Gavel className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-black tracking-widest uppercase">
                <span style={{ color: '#CC0000' }}>TITAN</span>
                <span className="text-foreground"> AUCTIONS</span>
              </span>
            </Link>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {"Africa's premier heavy equipment auction platform. Bid on excavators, cranes, dump trucks & more — direct from SA's top operators."}
            </p>

            {/* Stats */}
            <div className="flex gap-6 pt-1">
              <div className="pl-3" style={{ borderLeft: '2px solid #CC0000' }}>
                <div className="text-foreground font-bold text-lg leading-none">2,400+</div>
                <div className="text-muted-foreground text-xs mt-1 uppercase tracking-wide">Machines Sold</div>
              </div>
              <div className="pl-3" style={{ borderLeft: '2px solid #CC0000' }}>
                <div className="text-foreground font-bold text-lg leading-none">37</div>
                <div className="text-muted-foreground text-xs mt-1 uppercase tracking-wide">Live Auctions</div>
              </div>
            </div>

            {/* Socials */}
            <div className="flex gap-2 pt-1">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 flex items-center justify-center text-muted-foreground rounded-sm transition-colors hover:text-primary"
                  style={{ border: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#CC0000')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-5 flex items-center gap-2">
              <span className="w-4 h-[2px] inline-block shrink-0" style={{ background: '#CC0000' }} />
              Categories
            </h3>
            <ul className="space-y-3">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" style={{ color: '#CC0000' }} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-5 flex items-center gap-2">
              <span className="w-4 h-[2px] inline-block shrink-0" style={{ background: '#CC0000' }} />
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" style={{ color: '#CC0000' }} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-5 flex items-center gap-2">
              <span className="w-4 h-[2px] inline-block shrink-0" style={{ background: '#CC0000' }} />
              Contact Us
            </h3>
            <ul className="space-y-4 mb-6">
              <li className="flex items-start gap-3">
                <div className="w-7 h-7 flex items-center justify-center rounded-sm shrink-0 mt-0.5" style={{ border: '1px solid var(--border)' }}>
                  <MapPin className="h-3.5 w-3.5" style={{ color: '#CC0000' }} />
                </div>
                <span className="text-sm text-muted-foreground leading-relaxed">
                  123 Mining Drive, Sandton<br />
                  Johannesburg, 2196
                </span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-7 h-7 flex items-center justify-center rounded-sm shrink-0" style={{ border: '1px solid var(--border)' }}>
                  <Phone className="h-3.5 w-3.5" style={{ color: '#CC0000' }} />
                </div>
                <a href="tel:+27115551234" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  +27 11 555 1234
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-7 h-7 flex items-center justify-center rounded-sm shrink-0" style={{ border: '1px solid var(--border)' }}>
                  <Mail className="h-3.5 w-3.5" style={{ color: '#CC0000' }} />
                </div>
                <a href="mailto:info@titanauctions.co.za" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  info@titanauctions.co.za
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="p-4 rounded-sm" style={{ border: '1px solid var(--border)', background: 'var(--muted)' }}>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">
                Get Auction Alerts
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 text-sm text-foreground placeholder:text-muted-foreground px-3 py-2 rounded-sm outline-none transition-colors"
                  style={{ background: 'var(--background)', border: '1px solid var(--border)' }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#CC0000')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                />
                <button
                  className="px-3 py-2 rounded-sm text-white transition-opacity hover:opacity-80"
                  style={{ background: '#CC0000' }}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px mb-8" style={{ background: 'linear-gradient(90deg, transparent, var(--border) 30%, var(--border) 70%, transparent)' }} />

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Titan Auctions (Pty) Ltd. All rights reserved. Reg. No. 2020/123456/07
          </p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'POPIA'].map((label) => (
              <Link key={label} href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wide">
                {label}
              </Link>
            ))}
          </div>
        </div>

      </div>
    </footer>
  )
}