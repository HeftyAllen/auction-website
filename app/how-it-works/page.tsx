'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, UserPlus, Search, Gavel, Truck, ChevronDown, Shield, Clock, MapPin, Zap } from 'lucide-react'

/* ─── Intersection observer ─── */
function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } },
      { threshold }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, inView }
}

function Reveal({ children, delay = 0, y = 24, style = {} }: { children: React.ReactNode; delay?: number; y?: number; style?: React.CSSProperties }) {
  const { ref, inView } = useInView()
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : `translateY(${y}px)`,
      transition: `opacity 0.75s cubic-bezier(0.4,0,0.2,1) ${delay}s, transform 0.75s cubic-bezier(0.4,0,0.2,1) ${delay}s`,
      ...style,
    }}>{children}</div>
  )
}

/* ─── Step data ─── */
const steps = [
  {
    num: '01',
    title: 'Create Account',
    shortTitle: 'Register',
    description: 'Sign up for free in minutes. Provide your details, verify your identity, and get approved to start bidding on premium heavy equipment.',
    detail: 'Our KYC process is fully digital — upload your ID, proof of address, and banking details. Approval takes under 24 hours.',
    icon: UserPlus,
    accent: '#CC0000',
    label: 'Free & Fast',
  },
  {
    num: '02',
    title: 'Browse & Filter',
    shortTitle: 'Explore',
    description: 'Explore our extensive catalog of excavators, dump trucks, cranes, and more. Use advanced filters to find exactly what you need.',
    detail: 'Filter by province, machine type, operating hours, year, price range, and condition badge. Save searches and get alerts.',
    icon: Search,
    accent: '#F5A623',
    label: 'Smart Search',
  },
  {
    num: '03',
    title: 'Place Your Bid',
    shortTitle: 'Bid Live',
    description: 'Found what you want? Place your bid in real-time during live auctions. Watch the countdown and compete with other buyers.',
    detail: 'Our live auction engine updates in real time. Set a maximum bid and our system will auto-bid for you up to your limit. SMS alerts keep you in the loop.',
    icon: Gavel,
    accent: '#60a5fa',
    label: 'Real-Time',
  },
  {
    num: '04',
    title: 'Win & Collect',
    shortTitle: 'Collect',
    description: "Won the auction? Complete payment via EFT within 48 hours. Our team guides you through the entire handover process.",
    detail: 'Our logistics partners can transport anywhere in South Africa. Collection is also available directly from the seller in all 9 provinces.',
    icon: Truck,
    accent: '#4ade80',
    label: 'Nationwide',
  },
]

const faqs = [
  { question: 'How do I register to bid?', answer: 'Registration is free and takes just a few minutes. Click "Sign In" at the top of the page, select "Create Account", and fill in your details. Once approved, you can start bidding immediately.' },
  { question: 'What payment methods do you accept?', answer: 'We accept Electronic Funds Transfer (EFT) as our primary payment method. Payment must be made within 48 hours of winning an auction. Our finance team is available to assist.' },
  { question: 'Is there a buyer premium?', answer: 'Yes, a buyer premium of 5% is added to the final hammer price. The total amount payable will be clearly displayed before you confirm your bid.' },
  { question: 'Can I inspect equipment before bidding?', answer: "Absolutely! We encourage all buyers to inspect equipment before bidding. Each listing includes detailed photos, specifications, and inspection reports. For high-value items, we can arrange on-site inspections." },
  { question: 'How does the bidding process work?', answer: 'Our live auctions run in real-time with countdown timers. Simply enter your bid amount (minimum increment is R5,000) and click "Place Bid". The highest bidder when the timer ends wins.' },
  { question: 'What happens if I win an auction?', answer: "You'll receive an email with your winning details and invoice. Complete payment within 48 hours via EFT. Once confirmed, you can arrange collection or delivery." },
  { question: 'Do you offer delivery services?', answer: 'While we do not directly provide delivery, we partner with trusted heavy equipment transport companies across South Africa.' },
  { question: 'What does Certified status mean?', answer: 'Equipment marked as "Certified" has undergone a comprehensive inspection by qualified technicians, including mechanical assessment, safety checks, and verification of operating hours.' },
  { question: 'Can I sell my equipment on Titan Auctions?', answer: 'Yes! Click "List Equipment" to get started. Our team will evaluate your equipment, take professional photos, and create a compelling listing to maximise your return.' },
]

/* ─── FAQ Accordion Item ─── */
function FaqItem({ faq, index }: { faq: { question: string; answer: string }; index: number }) {
  const [open, setOpen] = useState(false)
  const { ref, inView } = useInView(0.05)
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    if (contentRef.current) {
      setHeight(open ? contentRef.current.scrollHeight : 0)
    }
  }, [open])

  return (
    <div
      ref={ref}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(16px)',
        transition: `opacity 0.6s ease ${index * 0.05}s, transform 0.6s ease ${index * 0.05}s`,
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        style={{
          background: open ? '#0f0f0f' : '#0a0a0a',
          border: `1px solid ${open ? 'rgba(204,0,0,0.25)' : 'rgba(255,255,255,0.055)'}`,
          borderRadius: 3, overflow: 'hidden',
          cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s',
          marginBottom: 6,
        }}
      >
        <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 14, fontWeight: 600, color: open ? '#fff' : 'rgba(255,255,255,0.6)', letterSpacing: '0.2px', transition: 'color 0.2s' }}>
            {faq.question}
          </span>
          <ChevronDown size={14} strokeWidth={1.5} style={{
            flexShrink: 0, color: open ? '#CC0000' : '#333',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1), color 0.2s',
          }} />
        </div>
        <div ref={contentRef} style={{ height, overflow: 'hidden', transition: 'height 0.35s cubic-bezier(0.4,0,0.2,1)' }}>
          <div style={{ padding: '0 22px 18px' }}>
            <div style={{ width: '100%', height: 1, background: 'rgba(255,255,255,0.04)', marginBottom: 16 }} />
            <p style={{ margin: 0, fontFamily: "'Barlow', sans-serif", fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.8, fontWeight: 300 }}>
              {faq.answer}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── HOW IT WORKS PAGE ─── */
export default function HowItWorksPage() {
  const [activeStep, setActiveStep] = useState(0)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observers = stepRefs.current.map((el, i) => {
      if (!el) return null
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveStep(i) },
        { threshold: 0.5, rootMargin: '-20% 0px -20% 0px' }
      )
      obs.observe(el)
      return obs
    })
    return () => observers.forEach(obs => obs?.disconnect())
  }, [])

  return (
    <div style={{ background: '#080808', minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@300;400;500;600;700;800&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blinkDot  { 0%,100%{opacity:1} 50%{opacity:0.1} }
        @keyframes lineGrow  { from{scaleX:0} to{scaleX:1} }
        @keyframes floatGlyph{ 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes pulseRing { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(1.6);opacity:0} }
        @keyframes dashDraw  { from{stroke-dashoffset:1000} to{stroke-dashoffset:0} }
        @keyframes countSlide{ from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }

        .step-nav-dot {
          width:8px; height:8px; border-radius:50%; background:rgba(255,255,255,0.08);
          border:1px solid rgba(255,255,255,0.1); cursor:pointer;
          transition:all 0.3s cubic-bezier(0.4,0,0.2,1);
          position:relative;
        }
        .step-nav-dot.active { background:#CC0000; border-color:#CC0000; transform:scale(1.4); }
        .step-nav-dot::after { content:''; position:absolute; inset:-4px; border-radius:50%; border:1px solid #CC0000; opacity:0; transition:opacity 0.3s; }
        .step-nav-dot.active::after { animation:pulseRing 1.2s ease-out infinite; }

        .btn-primary {
          display:inline-flex; align-items:center; gap:10px; position:relative; overflow:hidden;
          background:#CC0000; color:#fff; text-decoration:none;
          font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:12px;
          letter-spacing:2.5px; text-transform:uppercase; padding:14px 32px; border-radius:2px;
          transition:opacity 0.2s;
        }
        .btn-primary::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,0.1); transform:translateX(-100%); transition:transform 0.35s cubic-bezier(0.4,0,0.2,1); }
        .btn-primary:hover::after { transform:translateX(0); }

        .btn-outline {
          display:inline-flex; align-items:center; gap:8px;
          border:1px solid rgba(255,255,255,0.1); color:rgba(255,255,255,0.45);
          text-decoration:none; font-family:'Barlow Condensed',sans-serif; font-weight:600;
          font-size:12px; letter-spacing:2.5px; text-transform:uppercase; padding:14px 28px;
          border-radius:2px; transition:border-color 0.25s, color 0.25s;
        }
        .btn-outline:hover { border-color:rgba(255,255,255,0.28); color:rgba(255,255,255,0.75); }

        /* Responsive */
        @media (max-width:1024px) {
          .step-chapter { grid-template-columns:1fr !important; }
          .step-chapter .step-visual { display:none; }
          .process-sticky { position:static !important; }
          .stats-strip { grid-template-columns:repeat(2,1fr) !important; }
        }
        @media (max-width:768px) {
          .hero-title { font-size:clamp(54px,14vw,90px) !important; }
          .page-pad { padding-left:24px !important; padding-right:24px !important; }
          .step-body { padding:40px 24px !important; }
          .faq-cols { grid-template-columns:1fr !important; }
          .trust-pills { flex-wrap:wrap !important; }
          .steps-progress-nav { display:none !important; }
          .stats-strip { grid-template-columns:1fr 1fr !important; }
        }
        @media (max-width:480px) {
          .hero-title { font-size:clamp(44px,13vw,72px) !important; }
          .page-pad { padding-left:20px !important; padding-right:20px !important; }
          .stats-strip { grid-template-columns:1fr 1fr !important; }
        }
      `}</style>

      {/* ═══ HERO ═══ */}
      <section style={{ position: 'relative', padding: '100px 0 80px', overflow: 'hidden', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        {/* Large ghost text */}
        <div style={{
          position: 'absolute', top: '-2%', right: '-2%',
          fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(120px,18vw,260px)',
          color: 'rgba(255,255,255,0.018)', lineHeight: 1, letterSpacing: '-2px',
          pointerEvents: 'none', userSelect: 'none', zIndex: 0,
          animation: 'floatGlyph 8s ease-in-out infinite',
        }}>PROCESS</div>

        {/* Red bottom gradient */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(204,0,0,0.3), transparent)' }} />

        <div className="page-pad" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 52px', position: 'relative', zIndex: 1 }}>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 48, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 560 }}>
              {/* Eyebrow */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, animation: 'fadeUp 0.6s ease 0.1s both' }}>
                <div style={{ width: 22, height: 1.5, background: '#CC0000' }} />
                <span style={{ color: '#CC0000', fontFamily: "'Barlow Condensed', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '4px', textTransform: 'uppercase' }}>
                  Simple Process
                </span>
              </div>

              <h1 className="hero-title" style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 'clamp(56px,8vw,110px)',
                lineHeight: 0.88, letterSpacing: '2px', color: '#fff', fontWeight: 400,
                marginBottom: 28,
                animation: 'fadeUp 0.8s cubic-bezier(0.4,0,0.2,1) 0.2s both',
              }}>
                Bid.<br />Win.<br /><span style={{ color: '#CC0000' }}>Own.</span>
              </h1>

              <p style={{
                color: 'rgba(255,255,255,0.35)', fontSize: 14, lineHeight: 1.85, fontWeight: 300,
                fontFamily: "'Barlow', sans-serif", maxWidth: 380,
                animation: 'fadeUp 0.8s cubic-bezier(0.4,0,0.2,1) 0.35s both',
              }}>
                Purchasing heavy equipment has never been easier. Follow our four-step process to secure your next machine from anywhere in South Africa.
              </p>
            </div>

            {/* Trust pills */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, animation: 'fadeUp 0.8s ease 0.5s both' }}>
              {[
                { icon: <Shield size={12} strokeWidth={1.5} />, label: 'Verified Listings', sub: 'Every item inspected' },
                { icon: <Clock size={12} strokeWidth={1.5} />, label: 'Approved in 24hrs', sub: 'Fast onboarding' },
                { icon: <MapPin size={12} strokeWidth={1.5} />, label: 'All 9 Provinces', sub: 'Nationwide reach' },
                { icon: <Zap size={12} strokeWidth={1.5} />, label: 'Real-Time Bidding', sub: 'Live auction engine' },
              ].map((pill, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.055)',
                  borderRadius: 3, padding: '13px 18px', minWidth: 220,
                  transition: 'border-color 0.2s',
                }}>
                  <div style={{ color: '#CC0000', flexShrink: 0 }}>{pill.icon}</div>
                  <div>
                    <p style={{ margin: 0, fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, fontSize: 12, color: '#ccc', letterSpacing: '0.3px' }}>{pill.label}</p>
                    <p style={{ margin: 0, fontFamily: "'Barlow', sans-serif", fontWeight: 300, fontSize: 10, color: '#2a2a2a' }}>{pill.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step quick nav */}
          <div style={{ display: 'flex', gap: 3, marginTop: 52, flexWrap: 'wrap', animation: 'fadeUp 0.8s ease 0.65s both' }}>
            {steps.map((s, i) => (
              <button
                key={i}
                onClick={() => stepRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: activeStep === i ? 'rgba(204,0,0,0.12)' : 'rgba(255,255,255,0.025)',
                  border: `1px solid ${activeStep === i ? 'rgba(204,0,0,0.35)' : 'rgba(255,255,255,0.06)'}`,
                  color: activeStep === i ? '#fff' : '#333',
                  fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, fontSize: 11,
                  letterSpacing: '1.5px', textTransform: 'uppercase', padding: '10px 16px',
                  borderRadius: 2, cursor: 'pointer', transition: 'all 0.25s',
                }}
              >
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: activeStep === i ? '#CC0000' : '#2a2a2a' }}>{s.num}</span>
                {s.shortTitle}
              </button>
            ))}
          </div>
        </div>
      </section>


      {/* ═══ STEPS — immersive chapters ═══ */}
      <section style={{ position: 'relative', padding: '24px 0' }}>

        {/* Sticky side progress nav */}
        <div className="steps-progress-nav" style={{
          position: 'fixed', right: 28, top: '50%', transform: 'translateY(-50%)',
          display: 'flex', flexDirection: 'column', gap: 10, zIndex: 50,
        }}>
          {steps.map((s, i) => (
            <button
              key={i}
              onClick={() => stepRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className={`step-nav-dot ${activeStep === i ? 'active' : ''}`}
              title={s.shortTitle}
            />
          ))}
        </div>

        {steps.map((step, i) => {
          const Icon = step.icon
          const isEven = i % 2 === 0
          return (
            <div
              key={step.num}
              ref={el => { stepRefs.current[i] = el }}
              style={{
                position: 'relative', minHeight: '80vh', display: 'flex', alignItems: 'center',
                borderBottom: i < steps.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                background: i % 2 === 0 ? '#080808' : '#070707',
                overflow: 'hidden',
              }}
            >
              {/* Giant step number watermark */}
              <div style={{
                position: 'absolute',
                [isEven ? 'right' : 'left']: '-1%',
                top: '50%', transform: 'translateY(-50%)',
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 'clamp(180px,25vw,380px)',
                color: 'rgba(255,255,255,0.013)',
                lineHeight: 1, letterSpacing: '-4px',
                pointerEvents: 'none', userSelect: 'none',
              }}>{step.num}</div>

              {/* Accent line top */}
              {i === 0 && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(to right, #CC0000 0%, transparent 60%)' }} />}

              <div
                className="step-chapter page-pad"
                style={{
                  maxWidth: 1200, margin: '0 auto', padding: '72px 52px',
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: 64, alignItems: 'center', width: '100%', position: 'relative', zIndex: 1,
                }}
              >
                {/* Text side */}
                <div style={{ order: isEven ? 0 : 1 }}>
                  <Reveal delay={0.05}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: 3,
                        background: `${step.accent}12`, border: `1px solid ${step.accent}25`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: step.accent, flexShrink: 0,
                      }}>
                        <Icon size={20} strokeWidth={1.5} />
                      </div>
                      <div>
                        <span style={{ display: 'block', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: step.accent, letterSpacing: '2.5px', marginBottom: 2 }}>STEP {step.num}</span>
                        <span style={{
                          display: 'inline-block', background: `${step.accent}15`, border: `1px solid ${step.accent}25`,
                          color: step.accent, fontFamily: "'Barlow Condensed', sans-serif",
                          fontSize: 8, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
                          padding: '3px 8px', borderRadius: 2,
                        }}>{step.label}</span>
                      </div>
                    </div>
                  </Reveal>

                  <Reveal delay={0.1}>
                    <h2 style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: 'clamp(40px,5vw,68px)',
                      color: '#fff', letterSpacing: '1.5px', fontWeight: 400,
                      lineHeight: 0.9, marginBottom: 22,
                    }}>{step.title}</h2>
                  </Reveal>

                  <Reveal delay={0.15}>
                    <p style={{
                      fontFamily: "'Barlow', sans-serif", fontWeight: 400, fontSize: 14,
                      color: 'rgba(255,255,255,0.45)', lineHeight: 1.85, marginBottom: 20,
                    }}>{step.description}</p>
                  </Reveal>

                  <Reveal delay={0.2}>
                    <div style={{
                      background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)',
                      borderLeft: `2px solid ${step.accent}`,
                      borderRadius: '0 3px 3px 0', padding: '14px 18px', marginBottom: 32,
                    }}>
                      <p style={{ margin: 0, fontFamily: "'Barlow', sans-serif", fontWeight: 300, fontSize: 12, color: 'rgba(255,255,255,0.3)', lineHeight: 1.8 }}>
                        {step.detail}
                      </p>
                    </div>
                  </Reveal>

                  <Reveal delay={0.25}>
                    {i < steps.length - 1 ? (
                      <button
                        onClick={() => stepRefs.current[i + 1]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 8,
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: step.accent, fontFamily: "'Barlow Condensed', sans-serif",
                          fontWeight: 700, fontSize: 10, letterSpacing: '2.5px', textTransform: 'uppercase',
                          padding: 0, transition: 'gap 0.2s',
                        }}
                      >
                        Next: {steps[i + 1].shortTitle} <ArrowRight size={11} strokeWidth={2} />
                      </button>
                    ) : (
                      <Link href="/auctions" className="btn-primary">
                        Start Bidding <ArrowRight size={13} strokeWidth={2} />
                      </Link>
                    )}
                  </Reveal>
                </div>

                {/* Visual side */}
                <div className="step-visual" style={{ order: isEven ? 1 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Reveal delay={0.12} y={40}>
                    <div style={{ position: 'relative' }}>
                      {/* Large icon display */}
                      <div style={{
                        width: 260, height: 260,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${step.accent}08 0%, transparent 70%)`,
                        border: `1px solid ${step.accent}10`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        position: 'relative',
                      }}>
                        {/* Outer ring */}
                        <div style={{
                          position: 'absolute', inset: -20,
                          borderRadius: '50%', border: `1px solid ${step.accent}08`,
                          animation: 'pulseRing 3s ease-out infinite',
                        }} />
                        <div style={{
                          position: 'absolute', inset: -40,
                          borderRadius: '50%', border: `1px solid ${step.accent}05`,
                          animation: 'pulseRing 3s ease-out 1s infinite',
                        }} />

                        {/* Icon */}
                        <div style={{
                          width: 100, height: 100, borderRadius: 16,
                          background: `${step.accent}10`, border: `1px solid ${step.accent}20`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: step.accent,
                        }}>
                          <Icon size={44} strokeWidth={1} />
                        </div>
                      </div>

                      {/* Floating step number */}
                      <div style={{
                        position: 'absolute', top: -16, right: -16,
                        fontFamily: "'Bebas Neue', sans-serif", fontSize: 80,
                        color: `${step.accent}18`, lineHeight: 1, letterSpacing: '1px',
                        pointerEvents: 'none',
                      }}>{step.num}</div>

                      {/* Info chip */}
                      <div style={{
                        position: 'absolute', bottom: -24, left: '50%', transform: 'translateX(-50%)',
                        background: '#0d0d0d', border: `1px solid ${step.accent}20`,
                        borderRadius: 2, padding: '8px 16px', whiteSpace: 'nowrap',
                        display: 'flex', alignItems: 'center', gap: 8,
                      }}>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: step.accent, display: 'inline-block', animation: 'blinkDot 1.4s infinite' }} />
                        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 10, color: step.accent, letterSpacing: '1.5px', fontWeight: 600 }}>{step.label}</span>
                      </div>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          )
        })}
      </section>


      {/* ═══ STATS STRIP ═══ */}
      <div style={{ background: '#060606', borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
        <div className="stats-strip page-pad" style={{
          maxWidth: 1200, margin: '0 auto', padding: '0 52px',
          display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
        }}>
          {[
            { value: '10,000+', label: 'Registered Buyers' },
            { value: 'R 2B+',   label: 'Equipment Sold' },
            { value: '500+',    label: 'Auctions Completed' },
            { value: '<24hrs',  label: 'Approval Time' },
          ].map((s, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{
                padding: '32px 0', paddingLeft: i > 0 ? 40 : 0,
                borderRight: i < 3 ? '1px solid rgba(255,255,255,0.035)' : 'none',
              }}>
                <p style={{ margin: '0 0 6px', fontFamily: "'Bebas Neue', sans-serif", fontSize: 38, color: '#F5A623', letterSpacing: '1px', lineHeight: 1 }}>{s.value}</p>
                <p style={{ margin: 0, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 9, color: '#222', letterSpacing: '2.5px', textTransform: 'uppercase' }}>{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>


      {/* ═══ CTA BANNER ═══ */}
      <section style={{ padding: '88px 0', position: 'relative', overflow: 'hidden', background: '#080808', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 100% at 50% 50%, rgba(204,0,0,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="page-pad" style={{ maxWidth: 720, margin: '0 auto', padding: '0 52px', textAlign: 'center', position: 'relative' }}>
          <Reveal>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(204,0,0,0.08)', border: '1px solid rgba(204,0,0,0.15)', borderRadius: 2, padding: '6px 14px', marginBottom: 28 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#CC0000', display: 'inline-block', animation: 'blinkDot 1.4s infinite' }} />
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 9, color: '#CC0000', letterSpacing: '2.5px', fontWeight: 700 }}>READY TO START</span>
            </div>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(44px,6vw,72px)', letterSpacing: '2px', color: '#fff', margin: '0 0 18px', lineHeight: 0.9 }}>
              Ready to Bid on Your<br /><span style={{ color: '#F5A623' }}>Next Machine?</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, lineHeight: 1.75, margin: '0 0 40px', fontWeight: 300, fontFamily: "'Barlow', sans-serif" }}>
              Join thousands of buyers who have already found their perfect equipment on Titan Auctions.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/auctions" className="btn-primary">Browse Live Auctions <ArrowRight size={13} /></Link>
              <Link href="/contact" className="btn-outline">Contact Us</Link>
            </div>
          </Reveal>
        </div>
      </section>


      {/* ═══ FAQ ═══ */}
      <section style={{ padding: '88px 0', background: '#060606' }}>
        <div className="page-pad" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 52px' }}>

          <div className="faq-cols" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 64, alignItems: 'start' }}>

            {/* Left label */}
            <div style={{ position: 'sticky', top: 100 }}>
              <Reveal>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 18 }}>
                  <div style={{ width: 20, height: 1.5, background: '#CC0000' }} />
                  <span style={{ color: '#CC0000', fontFamily: "'Barlow Condensed', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '4px', textTransform: 'uppercase' }}>FAQ</span>
                </div>
                <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 44, letterSpacing: '2px', color: '#fff', margin: '0 0 18px', lineHeight: 0.9 }}>
                  Frequently<br />Asked
                </h2>
                <p style={{ color: '#222', fontFamily: "'Barlow', sans-serif", fontWeight: 300, fontSize: 12, lineHeight: 1.8, margin: '0 0 28px' }}>
                  Everything you need to know about buying heavy equipment through Titan Auctions.
                </p>
                <Link href="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#CC0000', fontFamily: "'Barlow Condensed', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', textDecoration: 'none', transition: 'gap 0.2s' }}>
                  Ask Us <ArrowRight size={10} />
                </Link>
              </Reveal>
            </div>

            {/* FAQ list */}
            <div>
              {faqs.map((faq, i) => <FaqItem key={i} faq={faq} index={i} />)}
            </div>
          </div>
        </div>
      </section>


      {/* ═══ BOTTOM CTA ═══ */}
      <section style={{ padding: '72px 0', background: '#080808', borderTop: '1px solid rgba(255,255,255,0.035)' }}>
        <div className="page-pad" style={{ maxWidth: 560, margin: '0 auto', padding: '0 52px', textAlign: 'center' }}>
          <Reveal>
            <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 24, fontWeight: 700, color: 'rgba(255,255,255,0.8)', margin: '0 0 10px', letterSpacing: '0.3px' }}>Still Have Questions?</h2>
            <p style={{ color: '#222', fontFamily: "'Barlow', sans-serif", fontWeight: 300, fontSize: 13, lineHeight: 1.8, margin: '0 0 28px' }}>
              Our team is here to help. Get in touch and we'll respond within 24 hours.
            </p>
            <Link href="/contact" className="btn-primary">Contact Support</Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}