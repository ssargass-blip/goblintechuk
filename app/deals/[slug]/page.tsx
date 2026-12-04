import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateDealLink } from "../../components/AffiliateDealLink";
import { SiteFooter } from "../../components/SiteFooter";
import { SiteHeader } from "../../components/SiteHeader";
import { loadEligibleDeals } from "../../lib/deal-data";
import { parsePrice } from "../../lib/deals";
import { absoluteSiteUrl, siteUrl } from "../../lib/site";
import { dealSearchMetadata, productBrand } from "../../lib/seo";

type DealPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const deals = await loadEligibleDeals();
  return deals.map((deal) => ({ slug: deal.slug }));
}

async function getDeal(slug: string) {
  const deals = await loadEligibleDeals();
  return deals.find((deal) => deal.slug === slug);
}

export async function generateMetadata({ params }: DealPageProps): Promise<Metadata> {
  const { slug } = await params;
  const deal = await getDeal(slug);

  if (!deal) {
    return {
      title: "Deal not found | GoblinTechUK",
      robots: { index: false, follow: false },
    };
  }

  const name = deal.cleanTitle || deal.title;
  const canonical = `/deals/${deal.slug}`;
  const { title, description } = dealSearchMetadata(name, deal.price, deal.merchant || deal.source);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${name} deal`,
      description,
      url: canonical,
      siteName: "GoblinTechUK",
      type: "website",
      images: deal.image ? [{ url: absoluteSiteUrl(deal.image), alt: name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} deal`,
      description,
      images: deal.image ? [absoluteSiteUrl(deal.image)] : undefined,
    },
  };
}

function formatCheckedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function DealPage({ params }: DealPageProps) {
  const { slug } = await params;
  const deal = await getDeal(slug);

  if (!deal) notFound();

  const name = deal.cleanTitle || deal.title;
  const merchant = deal.merchant || deal.source;
  const canonical = `${siteUrl}/deals/${deal.slug}`;
  const imageUrl = absoluteSiteUrl(deal.image);
  const checkedDate = formatCheckedDate(deal.lastCheckedAt || deal.timestamp);
  const price = parsePrice(deal.price);
  const brand = productBrand(deal.title);
  const eligibleDeals = await loadEligibleDeals();
  const position = eligibleDeals.findIndex((other) => other.dealId === deal.dealId);
  const neighbours = [
    eligibleDeals[(position + 1) % eligibleDeals.length],
    eligibleDeals[(position + eligibleDeals.length - 1) % eligibleDeals.length],
    eligibleDeals.find((other) => other.category === deal.category && other.dealId !== deal.dealId),
  ];
  const relatedDeals = [...new Map(neighbours.filter((other) => other && other.dealId !== deal.dealId).map((other) => [other!.dealId, other!])).values()];
  const description = `${name} is currently listed at ${deal.price} by ${merchant}. GoblinTechUK provides the product link and price snapshot so you can check the latest retailer details before buying.`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonical}#product`,
    name,
    image: imageUrl,
    description,
    sku: deal.dealId,
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    offers: {
      "@type": "Offer",
      url: deal.link,
      priceCurrency: "GBP",
      price,
      seller: {
        "@type": "Organization",
        name: merchant,
      },
    },
  };

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="store-shell detail-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <Link href="/#deals" className="detail-back">← Back to deals</Link>

        <article className="deal-detail-grid">
          <div className="detail-photo">
            <Image
              src={deal.image}
              alt={name}
              width={520}
              height={420}
              sizes="(max-width: 640px) 90vw, 42vw"
              unoptimized
            />
          </div>

          <div className="detail-copy">
            <p className="detail-category">{deal.category}</p>
            <h1>{name}</h1>
            <div className="detail-facts">
              <span>Sold by <strong>{merchant}</strong></span>
              {checkedDate && <span>Feed checked {checkedDate}</span>}
              {["Used", "Refurbished", "Open Box"].includes(deal.quality) && <span>{deal.quality}</span>}
            </div>
            <p className="detail-price">{deal.price}</p>
            <AffiliateDealLink deal={deal} className="store-button store-button-featured detail-action">
              View deal at {merchant} <span aria-hidden="true">↗</span>
            </AffiliateDealLink>
            <p className="detail-disclosure">
              We may earn a commission from this link, at no extra cost to you. Prices and availability may change at the retailer.
            </p>
          </div>
        </article>

        {relatedDeals.length > 0 && (
          <nav className="related-deals" aria-label="Related deals">
            <h2>More UK tech deals</h2>
            <ul>
              {relatedDeals.map((other) => (
                <li key={other.dealId}>
                  <Link href={"/deals/" + other.slug}>
                    {other.cleanTitle || other.title} <span>· {other.price}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
