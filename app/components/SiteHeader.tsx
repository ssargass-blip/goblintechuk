import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header id="top" className="store-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="store-shell header-inner">
        <Link href="/" className="store-brand">
          <span className="brand-symbol">
            <Image src="/goblin-icon.png" width={48} height={32} alt="" />
          </span>
          <span>GoblinTech<span className="brand-uk">UK</span></span>
        </Link>
        <nav aria-label="Main navigation" className="store-nav">
          <Link href="/#deals">Deals</Link>
          <Link href="/#offers">Offers &amp; codes</Link>
          <Link href="/#about">About</Link>
        </nav>
        <Link href="/#deal-search" className="header-search">
          <span className="search-icon" aria-hidden="true" /><span>Search</span>
        </Link>
      </div>
    </header>
  );
}
