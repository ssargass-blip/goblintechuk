"use client";

import type { CSSProperties, ReactNode } from "react";
import { trackDealClick } from "../lib/analytics";
import { getAffiliateUrl } from "../lib/deals";
import type { PreparedDeal } from "../types";

export function AffiliateDealLink({
  children,
  deal,
  placement = "deal_page",
  className,
  ariaLabel,
  trackAsTopDeal = false,
  style,
}: {
  children: ReactNode;
  deal: PreparedDeal;
  placement?: Parameters<typeof trackDealClick>[1];
  className?: string;
  ariaLabel?: string;
  trackAsTopDeal?: boolean;
  style?: CSSProperties;
}) {
  return (
    <a
      href={getAffiliateUrl(deal, placement)}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={() => trackDealClick(deal, placement, trackAsTopDeal)}
      style={style}
    >
      {children}
    </a>
  );
}
