import { Link } from 'react-router-dom';
import { SITE_CONTACT, buildWhatsAppUrl } from '../data/properties.js';

export function Footer({ compact = false }) {
  const year = new Date().getFullYear();
  const waHref = buildWhatsAppUrl(SITE_CONTACT.defaultWhatsappMessage);

  if (compact) {
    return (
      <footer className="footer">
        <div className="container footer-bottom">
          <span>© {year} Homes Eleven. All rights reserved.</span>
          <span>
            <Link to="/projects">All Projects</Link> · <Link to="/">Home</Link> ·{' '}
            <a href={SITE_CONTACT.phoneHref}>{SITE_CONTACT.phoneDisplay}</a> ·{' '}
            <a href={SITE_CONTACT.emailHref}>{SITE_CONTACT.email}</a>
          </span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="container footer-main">
        <div>
          <Link className="brand brand-footer" to="/#home">
            <span className="brand-mark">
              H<span>11</span>
            </span>
            <span className="brand-copy">
              <strong>HOMES ELEVEN</strong>
              <small>REAL ESTATE ADVISORY</small>
            </span>
          </Link>
          <p>
            Your trusted partner in real estate.
            <br />
            Discover the right property. Make the right investment. Build your
            future.
          </p>
        </div>

        <div>
          <h4>EXPLORE</h4>
          <Link to="/#about">About Us</Link>
          <Link to="/projects">Our Projects</Link>
          <Link to="/#properties">Property Categories</Link>
          <Link to="/#locations">Our Locations</Link>
          <Link to="/#services">Our Services</Link>
        </div>

        <div>
          <h4>GET IN TOUCH</h4>
          <a href={SITE_CONTACT.phoneHref}>{SITE_CONTACT.phoneDisplay}</a>
          <a href={SITE_CONTACT.emailHref}>{SITE_CONTACT.email}</a>
          <a
            href={SITE_CONTACT.websiteHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {SITE_CONTACT.websiteDisplay}
          </a>
          <a href={waHref} target="_blank" rel="noopener noreferrer">
            WhatsApp ↗
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} Homes Eleven. All rights reserved.</span>
        <span>Real Estate Advisory &amp; Property Investment</span>
      </div>
    </footer>
  );
}
