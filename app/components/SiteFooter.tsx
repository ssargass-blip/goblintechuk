import Link from "next/link";

export function SiteFooter() {
  return (
    <footer id="about" className="store-footer">
      <div className="store-shell">
        <div className="footer-main">
          <div>
            <Link href="/" className="footer-brand">GoblinTech<span>UK</span></Link>
            <p>Independent UK tech deal finder. Prices and availability may change at the retailer.</p>
          </div>
          <div className="footer-details">
            <details id="affiliate">
              <summary>Affiliate disclosure</summary>
              <p>We may earn a small commission when you buy through an affiliate link, at no extra cost to you. Affiliate links are tracked through <a href="https://www.awin.com/gb" target="_blank" rel="noopener noreferrer">Awin</a>.</p>
            </details>
            <details id="privacy">
              <summary>Privacy policy</summary>
              <p>GoblinTechUK uses Ahrefs Web Analytics to understand aggregate site usage, including page views and deal clicks. Ahrefs states that its web analytics is cookie-free by default and does not collect or store personally identifiable information.</p>
              <p>When you click an affiliate link, Awin and the retailer may process data under their own privacy policies. We do not receive your payment details from retailers.</p>
            </details>
          </div>
          <div className="footer-contact">
            <a href="mailto:hello@goblintechuk.uk">Contact us</a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
        <div className="footer-note">We may earn a commission from retailer links, at no extra cost to you.</div>
      </div>
    </footer>
  );
}
