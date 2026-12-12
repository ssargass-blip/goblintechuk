import { HolidayTrim } from "./HolidayTrim";

export function HeroSection() {
  return (
    <section className="store-hero" aria-labelledby="hero-title">
      <HolidayTrim />
      <div className="hero-copy">
        <h1 id="hero-title">Good tech.<br /><em>Better prices.</em></h1>
        <p>Find deals on laptops, phones, PC hardware and more from UK retailers.</p>
        <div className="hero-actions">
          <a className="hero-primary" href="#deals">Browse deals <span aria-hidden="true">↓</span></a>
          <a className="hero-secondary" href="#offers">Offers &amp; codes <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  );
}
