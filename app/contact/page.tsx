'use client'

import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react'

const inquiryTypes = [
  { value: 'buying',    label: 'Buying Equipment' },
  { value: 'selling',   label: 'Selling Equipment' },
  { value: 'technical', label: 'Technical Support' },
  { value: 'general',   label: 'General Inquiry' },
]

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', inquiryType: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))
    setIsSubmitting(false)
    setSubmitted(true)
    setFormData({ name: '', email: '', phone: '', inquiryType: '', message: '' })
  }

  const set = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }))

  return (
    <div style={{ background: '#080808', minHeight: '100vh', fontFamily: "'Barlow', sans-serif" }}>
      <style>{`
        @keyframes fadeUp   { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes successIn{ 0%{opacity:0;transform:scale(.95)} 100%{opacity:1;transform:scale(1)} }
        .field-label { display:block; font-family:'Barlow Condensed',sans-serif; font-size:10px; font-weight:700; letter-spacing:2.5px; color:rgba(255,255,255,.3); text-transform:uppercase; margin-bottom:8px; }
        .contact-input { width:100%; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.09); border-radius:3px; padding:13px 16px; color:#fff; font-family:'Barlow Condensed',sans-serif; font-size:14px; letter-spacing:.3px; outline:none; transition:border-color .25s,background .25s; box-sizing:border-box; }
        .contact-input:focus { border-color:rgba(204,0,0,.45); background:rgba(204,0,0,.02); }
        .contact-input::placeholder { color:rgba(255,255,255,.2); }
        select.contact-input option { background:#111; color:#fff; }
        .submit-btn { width:100%; background:#CC0000; color:#fff; border:none; border-radius:3px; padding:16px; font-family:'Barlow Condensed',sans-serif; font-size:13px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; cursor:pointer; position:relative; overflow:hidden; transition:background .2s; display:flex; align-items:center; justify-content:center; gap:8px; }
        .submit-btn::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.1); transform:translateX(-100%); transition:transform .25s; }
        .submit-btn:hover::after { transform:translateX(0); }
        .submit-btn:disabled { opacity:.6; cursor:not-allowed; }
        .info-card { background:#0d0d0d; border:1px solid rgba(255,255,255,.06); border-radius:3px; padding:22px; display:flex; gap:16px; align-items:flex-start; transition:border-color .25s; }
        .info-card:hover { border-color:rgba(204,0,0,.2); }
        .info-icon { width:42px; height:42px; border-radius:3px; background:rgba(204,0,0,.1); border:1px solid rgba(204,0,0,.2); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .info-link { color:rgba(255,255,255,.45); text-decoration:none; font-size:13px; line-height:1.7; transition:color .2s; }
        .info-link:hover { color:#CC0000; }
      `}</style>

      {/* HERO */}
      <div style={{ background: 'rgba(255,255,255,.015)', borderBottom: '1px solid rgba(255,255,255,.05)', padding: '64px 0 60px', textAlign: 'center', animation: 'fadeUp .5s cubic-bezier(.4,0,.2,1)' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '4px', color: 'rgba(204,0,0,.7)', textTransform: 'uppercase', marginBottom: 16 }}>Get In Touch</div>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 68, letterSpacing: '3px', color: '#fff', margin: '0 0 20px', lineHeight: 1 }}>
            Contact <span style={{ color: '#CC0000' }}>Our Team</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,.4)', fontSize: 15, lineHeight: 1.75, margin: 0, fontWeight: 300 }}>
            Have questions about buying or selling equipment? Our auction specialists are standing by to help.
          </p>
        </div>
      </div>

      {/* MAIN */}
      <section style={{ padding: '64px 0 100px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 48px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: 64 }}>

            {/* FORM */}
            <div style={{ animation: 'fadeUp .5s .1s cubic-bezier(.4,0,.2,1) both' }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 28 }}>Send Us a Message</div>

              {submitted ? (
                <div style={{ background: '#0d0d0d', border: '1px solid rgba(59,179,93,.2)', borderRadius: 4, padding: '48px 32px', textAlign: 'center', animation: 'successIn .4s cubic-bezier(.4,0,.2,1)' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(59,179,93,.1)', border: '1px solid rgba(59,179,93,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3BB35D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <h3 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 700, color: '#fff', margin: '0 0 10px', letterSpacing: '.5px' }}>Message Sent</h3>
                  <p style={{ color: 'rgba(255,255,255,.35)', fontSize: 14, margin: '0 0 28px', lineHeight: 1.65 }}>
                    {"We'll get back to you within 24 business hours."}
                  </p>
                  <button onClick={() => setSubmitted(false)} style={{ background: 'none', border: '1px solid rgba(255,255,255,.1)', borderRadius: 2, padding: '10px 24px', color: 'rgba(255,255,255,.5)', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer' }}>
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label className="field-label" htmlFor="ct-name">Full Name</label>
                      <input id="ct-name" className="contact-input" type="text" placeholder="John Doe"
                        value={formData.name} onChange={e => set('name', e.target.value)} required />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ct-email">Email Address</label>
                      <input id="ct-email" className="contact-input" type="email" placeholder="john@example.com"
                        value={formData.email} onChange={e => set('email', e.target.value)} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label className="field-label" htmlFor="ct-phone">Phone Number</label>
                      <input id="ct-phone" className="contact-input" type="tel" placeholder="+27 11 555 1234"
                        value={formData.phone} onChange={e => set('phone', e.target.value)} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ct-type">Inquiry Type</label>
                      <select id="ct-type" className="contact-input" value={formData.inquiryType} onChange={e => set('inquiryType', e.target.value)}>
                        <option value="">Select type</option>
                        {inquiryTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ct-msg">Message</label>
                    <textarea id="ct-msg" className="contact-input" placeholder="Tell us how we can help you..."
                      rows={5} value={formData.message} onChange={e => set('message', e.target.value)}
                      required style={{ resize: 'none' }} />
                  </div>
                  <button type="submit" className="submit-btn" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><circle cx="12" cy="12" r="10" strokeDasharray="31.4" strokeDashoffset="10"/></svg>
                        Sending...
                      </>
                    ) : (
                      <><Send size={14} />Send Message</>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* INFO */}
            <div style={{ animation: 'fadeUp .5s .2s cubic-bezier(.4,0,.2,1) both' }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 28 }}>Contact Information</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="info-card">
                  <div className="info-icon"><MapPin size={18} color="#CC0000" strokeWidth={1.5} /></div>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.75)', letterSpacing: '.5px', marginBottom: 6 }}>Office Address</div>
                    <div style={{ color: 'rgba(255,255,255,.38)', fontSize: 13, lineHeight: 1.7 }}>
                      123 Mining Drive, Sandton<br />Johannesburg, Gauteng 2196<br />South Africa
                    </div>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-icon"><Phone size={18} color="#CC0000" strokeWidth={1.5} /></div>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.75)', letterSpacing: '.5px', marginBottom: 6 }}>Phone</div>
                    <a href="tel:+27115551234" className="info-link" style={{ display: 'block' }}>+27 11 555 1234</a>
                    <a href="tel:+27115551235" className="info-link" style={{ display: 'block' }}>+27 11 555 1235 (Support)</a>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-icon"><Mail size={18} color="#CC0000" strokeWidth={1.5} /></div>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.75)', letterSpacing: '.5px', marginBottom: 6 }}>Email</div>
                    <a href="mailto:info@titanauctions.co.za" className="info-link" style={{ display: 'block' }}>info@titanauctions.co.za</a>
                    <a href="mailto:support@titanauctions.co.za" className="info-link" style={{ display: 'block' }}>support@titanauctions.co.za</a>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-icon"><Clock size={18} color="#CC0000" strokeWidth={1.5} /></div>
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.75)', letterSpacing: '.5px', marginBottom: 6 }}>Business Hours</div>
                    <div style={{ color: 'rgba(255,255,255,.38)', fontSize: 13, lineHeight: 1.7 }}>
                      Monday – Friday: 08:00 – 17:00<br />Saturday: 09:00 – 13:00<br />Sunday: Closed
                    </div>
                  </div>
                </div>
              </div>

              {/* Map placeholder */}
              <div style={{ marginTop: 12, borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(255,255,255,.06)', height: 180, background: 'rgba(255,255,255,.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
                <MapPin size={26} color="rgba(255,255,255,.15)" strokeWidth={1.5} />
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, letterSpacing: '2px', color: 'rgba(255,255,255,.15)', textTransform: 'uppercase' }}>Sandton, Johannesburg</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
