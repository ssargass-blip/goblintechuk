"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AffiliateDealLink } from "./components/AffiliateDealLink";
import { HeroSection } from "./components/HeroSection";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { getStoreLogo } from "./lib/partners";
import { productCardCopy } from "./lib/product-card";
import {
  getCheckedTime,
  getEligibleDeals,
  groupPhoneDeals,
  isAffiliateDeal,
  isOffer,
  parsePrice,
  prepareDeals,
} from "./lib/deals";
import type { PreparedDeal, SortOption } from "./types";

const quickCategories = ["All", "Gaming", "GPUs", "Laptops", "SSDs"];
const extraCategories = ["Phones", "Tablets", "Monitors", "TVs", "Projectors", "Hardware", "Accessories", "Other"];
const dealPageSize = 16;
const offerPageSize = 6;
const deliveryCutoff = Date.parse("2026-12-21T15:00:00Z");
const sortByDate = (first: PreparedDeal, second: PreparedDeal) => getCheckedTime(second) - getCheckedTime(first);

function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/\b(\d+)\s*(gb|tb)\b/g, "$1$2").trim();
}

const sorters: Record<SortOption, (first: PreparedDeal, second: PreparedDeal) => number> = {
  featured: sortByDate,
  newest: sortByDate,
  "price-asc": (first, second) => parsePrice(first.price) - parsePrice(second.price),
  "price-desc": (first, second) => parsePrice(second.price) - parsePrice(first.price),
  az: (first, second) => first.title.localeCompare(second.title),
  za: (first, second) => second.title.localeCompare(first.title),
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", timeZone: "Europe/London",
});

function formatDate(value?: string) {
  const date = new Date(value || "");
  return Number.isFinite(date.getTime()) ? dateFormatter.format(date) : null;
}

function Merchant({ deal }: { deal: PreparedDeal }) {
  const logo = getStoreLogo(deal);
  const merchant = deal.merchant || deal.source;
  return (
    <span className="merchant">
      {logo && <Image className="merchant-logo" src={logo.src} alt="" width={58} height={22} style={logo.crop ? { objectFit: "cover" } : undefined} />}
      <span>{merchant}</span>
    </span>
  );
}

function ProductPhoto({ deal }: { deal: PreparedDeal }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="product-photo">
      {deal.image && !failed ? (
        <Image
          src={deal.image}
          alt=""
          fill
          sizes="(max-width: 600px) 44vw, (max-width: 900px) 30vw, 280px"
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : <span>Image unavailable</span>}
    </div>
  );
}

function ProductCard({
  deal, variants, featured, hasDetails,
}: {
  deal: PreparedDeal;
  variants: { deal: PreparedDeal; colour: string }[];
  featured: boolean;
  hasDetails: boolean;
}) {
  const title = deal.title;
  const copy = productCardCopy(title, deal.category);
  const cta = "View at " + (deal.merchant || getStoreLogo(deal)?.alt || "retailer");
  const checked = formatDate(deal.lastCheckedAt || deal.timestamp);
  const condition = ["Used", "Refurbished", "Open Box"].includes(deal.quality) ? deal.quality : null;
  const placement = featured ? "featured_deal" : "product_grid";

  return (
    <article className={featured ? "product-card product-featured" : "product-card"}>
      <div className="product-visual">
        <ProductPhoto key={deal.image} deal={deal} />
        {featured && <span className="featured-tag">Goblin’s pick</span>}
        {condition && <span className="condition-tag">{condition}</span>}
      </div>
      <div className="product-content">
        <div className="product-meta"><Merchant deal={deal} /><span>{deal.category}</span></div>
        <h3>
          {hasDetails ? <Link href={"/deals/" + deal.slug}>{copy.name}</Link> : copy.name}
        </h3>
        {copy.specs && <p className="product-specs">{copy.specs}</p>}
        {copy.name !== title && (
          <details className="product-full-title">
            <summary>Full product name</summary>
            <p>{title}</p>
          </details>
        )}
        {variants.length > 0 && (
          <details className="colour-options">
            <summary>More colours ({variants.length})</summary>
            <div>
              {variants.map(({ deal: variant, colour }) => (
                <AffiliateDealLink key={variant.dealId} deal={variant} placement="product_grid">
                  {colour} <span aria-hidden="true">↗</span>
                </AffiliateDealLink>
              ))}
            </div>
          </details>
        )}
        <div className="price-line">
          <strong>{deal.price}</strong>
          {deal.oldPrice && <del>{deal.oldPrice}</del>}
          {deal.discount && <span className="price-discount">{deal.discount}</span>}
        </div>
        <AffiliateDealLink
          deal={deal}
          className={featured ? "store-button store-button-featured" : "store-button"}
          placement={placement}
          trackAsTopDeal={featured}
          ariaLabel={cta + " – " + title}
        >
          <span className="store-button-label">{cta}</span> <span aria-hidden="true">↗</span>
        </AffiliateDealLink>
        <div className="checked-date">{checked && "Feed checked " + checked}</div>
      </div>
    </article>
  );
}

export function HomeClient({ initialDeals }: { initialDeals: PreparedDeal[] }) {
  const [deals, setDeals] = useState(initialDeals);
  const [category, setCategory] = useState("All");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const [dealLimit, setDealLimit] = useState(dealPageSize);
  const [retailer, setRetailer] = useState("");
  const [offerLimit, setOfferLimit] = useState(offerPageSize);
  const [now, setNow] = useState<number | null>(null);
  const [feedStatus, setFeedStatus] = useState<"loading" | "ready" | "error">(
    initialDeals.length ? "ready" : "loading",
  );

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      try {
        const response = await fetch("/deals.json", { signal: controller.signal });
        if (!response.ok) throw new Error("The deal feed is unavailable.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("The deal feed is invalid.");
        setDeals(prepareDeals(data));
        setNow(Date.now());
        setFeedStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setNow(Date.now());
          setFeedStatus("error");
        }
      }
    }

    const remaining = deliveryCutoff - Date.now();
    const timer = remaining > 0 ? window.setTimeout(() => setNow(Date.now()), remaining) : undefined;
    void refresh();
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const { products, offers, eligibleIds, featured, featuredRow } = useMemo(() => {
    const eligible = getEligibleDeals(deals);
    const firstByCategory = new Map<string, PreparedDeal>();
    for (const deal of eligible) {
      if (!firstByCategory.has(deal.category)) firstByCategory.set(deal.category, deal);
    }
    return {
      products: deals.filter((deal) => !isOffer(deal) && isAffiliateDeal(deal)),
      offers: deals.filter((deal) => {
        if (!isOffer(deal) || !isAffiliateDeal(deal)) return false;
        if (now === null) return true;
        const start = Date.parse(deal.offerStartDate || "");
        const expiry = Date.parse(deal.offerEndDate || "");
        return (!Number.isFinite(start) || start <= now) &&
          (!Number.isFinite(expiry) || expiry > now);
      }).sort((a, b) => Number(Boolean(b.offerCode)) - Number(Boolean(a.offerCode))),
      eligibleIds: new Set(eligible.map((deal) => deal.dealId)),
      featured: eligible[0],
      featuredRow: [...firstByCategory.values()].slice(0, 4),
    };
  }, [deals, now]);

  const showDeliveryNotice = now !== null && now < deliveryCutoff && ["", "Box", "Laptop Outlet"].includes(retailer);
  const retailers = [...new Set(offers.map((offer) => offer.merchant || offer.source))].sort();
  const shownOffers = retailer
    ? offers.filter((offer) => (offer.merchant || offer.source) === retailer)
    : offers;

  const categoryCounts = useMemo(() => {
    const groups = groupPhoneDeals(products);
    const counts = new Map<string, number>([["All", groups.length]]);
    for (const { deal } of groups) counts.set(deal.category, (counts.get(deal.category) || 0) + 1);
    return counts;
  }, [products]);

  const query = normalizeSearch(search);
  const productGroups = useMemo(() => {
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = products
      .filter((deal) => {
        if (category !== "All" && deal.category !== category) return false;
        const haystack = normalizeSearch([deal.title, deal.cleanTitle, deal.merchant].join(" "));
        return terms.every((term) => haystack.includes(term));
      })
      .sort(sorters[sort]);

    if (sort === "featured" && category === "All" && !query) {
      const featuredIds = new Set(featuredRow.map((deal) => deal.dealId));
      return groupPhoneDeals([...featuredRow, ...matches.filter((deal) => !featuredIds.has(deal.dealId))]);
    }
    return groupPhoneDeals(matches);
  }, [products, query, category, sort, featuredRow]);

  function categoryButton(item: string, className?: string) {
    return (
      <button
        key={item}
        type="button"
        className={className}
        aria-pressed={category === item}
        onClick={() => {
          setCategory(item);
          setDealLimit(dealPageSize);
        }}
      >
        {item === "All" ? "All deals" : item} <span>{categoryCounts.get(item) || 0}</span>
      </button>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="store-main">
        <div className="store-shell">
          <HeroSection />

          <section id="deals" aria-labelledby="deals-title" className="catalogue">
            <div className="catalogue-header">
              <div>
                <h2 id="deals-title">Browse deals</h2>
                <p>Prices from UK retailers, checked by the Goblin.</p>
              </div>
              <label className="search-control">
                <span className="search-icon" aria-hidden="true" />
                <input
                  id="deal-search"
                  type="search"
                  aria-label="Search deals"
                  placeholder="Try RTX 5070, 1TB SSD…"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setDealLimit(dealPageSize);
                  }}
                />
              </label>
            </div>

            <div className="category-list" data-expanded={showAllCategories} role="group" aria-label="Filter by category">
              {quickCategories.map((item) => categoryButton(item))}
              <button
                type="button"
                className="category-toggle"
                aria-expanded={showAllCategories}
                aria-controls="extra-categories"
                onClick={() => setShowAllCategories((expanded) => !expanded)}
              >
                {showAllCategories ? "Fewer categories" : "All categories"}
              </button>
              <div id="extra-categories" className="extra-categories">
                {extraCategories.map((item) => categoryButton(item, "extra-category"))}
              </div>
            </div>

            <div className="catalogue-toolbar">
              <span role="status">{productGroups.length} {productGroups.length === 1 ? "deal" : "deals"}</span>
              <label className="sort-control">
                <span>Sort by</span>
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value as SortOption);
                    setDealLimit(dealPageSize);
                  }}
                >
                  <option value="featured">Featured first</option>
                  <option value="newest">Latest checked</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="az">Name: A to Z</option>
                  <option value="za">Name: Z to A</option>
                </select>
              </label>
            </div>

            {feedStatus === "error" && (
              <p className="feed-notice" role="status">
                {deals.length ? "The latest feed could not be loaded. Showing the last available deals." : "Deals are temporarily unavailable."}
              </p>
            )}
            {feedStatus === "loading" && <p className="feed-notice" role="status">Loading deals…</p>}
            {feedStatus === "ready" && productGroups.length === 0 && (
              <div className="empty-state">
                <h3>No matching deals</h3>
                <p>Try another search or category.</p>
                <button type="button" className="secondary-button" onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setDealLimit(dealPageSize);
                }}>Clear filters</button>
              </div>
            )}

            <div className="product-grid">
              {productGroups.slice(0, dealLimit).map(({ deal, variants }) => (
                <ProductCard
                  key={deal.dealId}
                  deal={deal}
                  variants={variants}
                  featured={deal.dealId === featured?.dealId}
                  hasDetails={eligibleIds.has(deal.dealId)}
                />
              ))}
            </div>
            {productGroups.length > dealLimit && (
              <div className="load-more">
                <button className="secondary-button" type="button" onClick={() => setDealLimit(dealLimit + dealPageSize)}>
                  Show more deals
                </button>
              </div>
            )}
          </section>

          <section id="offers" className="offers-section" aria-labelledby="offers-title">
            <div className="catalogue-header">
              <div>
                <h2 id="offers-title">Offers &amp; codes</h2>
                <p>Promotions and voucher codes from our partners.</p>
              </div>
              <label className="sort-control">
                <span>Retailer</span>
                <select value={retailer} onChange={(event) => {
                  setRetailer(event.target.value);
                  setOfferLimit(offerPageSize);
                }}>
                  <option value="">All retailers</option>
                  {retailers.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
            </div>

            {shownOffers.length || showDeliveryNotice ? (
              <div className="offer-grid">
                {showDeliveryNotice && (
                  <article className="offer-card">
                    <h3>Christmas delivery: Box and Laptop Outlet</h3>
                    <p>Box and Laptop Outlet list 3 pm UK time on 21 December as their Christmas delivery cutoff. Check the delivery estimate for your item and postcode at checkout.</p>
                    <p><a href="https://box.co.uk/delivery-info">Box delivery information</a> and <a href="https://www.laptopoutlet.co.uk/delivery-info">Laptop Outlet delivery information</a></p>
                  </article>
                )}
                {shownOffers.slice(0, offerLimit).map((offer) => {
                  const expiry = formatDate(offer.offerEndDate);
                  return (
                    <article className="offer-card" key={offer.dealId}>
                      <Merchant deal={offer} />
                      <h3>{offer.title}</h3>
                      {offer.offerCode && <p>Code <code>{offer.offerCode}</code></p>}
                      {expiry && <p>Ends {expiry}</p>}
                      {offer.description && offer.description !== offer.title && (
                        <details className="offer-description">
                          <summary>Offer details</summary>
                          <p>{offer.description}</p>
                        </details>
                      )}
                      <AffiliateDealLink className="offer-link" deal={offer} placement="featured_offer">
                        View offer <span aria-hidden="true">↗</span>
                      </AffiliateDealLink>
                    </article>
                  );
                })}
              </div>
            ) : <p className="feed-notice">No active offers to show.</p>}

            {shownOffers.length > offerLimit && (
              <div className="load-more">
                <button className="secondary-button" type="button" onClick={() => setOfferLimit(offerLimit + offerPageSize)}>
                  Show more offers
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
