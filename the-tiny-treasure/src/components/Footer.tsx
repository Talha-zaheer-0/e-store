import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '../config/brand';

export const Footer: React.FC = () => {
  const waHref = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${BRAND.name}! I need help selecting jewelry.`
  )}`;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h3>Get In Touch</h3>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={15} style={{ flexShrink: 0, marginTop: 2, color: '#e4c48a' }} />
                <span>{BRAND.address}</span>
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Mail size={15} style={{ flexShrink: 0, color: '#e4c48a' }} />
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={15} style={{ flexShrink: 0, color: '#e4c48a' }} />
                <span>Customer: {BRAND.customerPhone}</span>
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={15} style={{ flexShrink: 0, color: '#e4c48a' }} />
                <span>Wholesale: {BRAND.wholesalePhone}</span>
              </li>
              <li style={{ marginTop: 6 }}>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#f3e6cc' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Follow {BRAND.handle}</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Help</h3>
            <ul className="footer-links">
              <li><Link to="/products/antique-turkish-reverse-ad-stone-long-chain-mala-set">Shipping & Flat Rate (Rs 250)</Link></li>
              <li><Link to="/products/antique-turkish-reverse-ad-stone-long-chain-mala-set">10-Day Return & Exchange</Link></li>
              <li><Link to="/collections/bridals">Bridal Styling Consultations</Link></li>
              <li><Link to="/account">Track Order Inquiry</Link></li>
              <li><Link to="/login">Customer Sign In</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Useful Links</h3>
            <ul className="footer-links">
              <li><Link to="/collections/bridals">The Shaadi Edit</Link></li>
              <li><Link to="/collections/mala-sets">Reverse AD Mala Sets</Link></li>
              <li><Link to="/collections/bangles">Kundan & Polki Bangles</Link></li>
              <li><Link to="/collections/islamic">Islamic Calligraphy</Link></li>
              <li><Link to="/collections/leftovers">Leftovers Vault Sale</Link></li>
              <li><Link to="/admin/login">Isolated Admin CMS Gateway</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Need Help?</h3>
            <p style={{ fontSize: 13, color: 'var(--ink-on-dark-muted)', marginBottom: 16 }}>
              Chat directly with our Karachi stylists for shade matching, bridal customization, or instant WhatsApp ordering.
            </p>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-block">
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
            <p style={{ fontSize: 11, color: 'var(--ink-on-dark-muted)', marginTop: 12 }}>
              Mon–Sat · 11:00 AM – 10:00 PM PKT
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {BRAND.name} ({BRAND.handle}). All rights reserved.</span>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <a href="/robots.txt">robots.txt</a>
            <a href="/sitemap.xml">sitemap.xml</a>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
