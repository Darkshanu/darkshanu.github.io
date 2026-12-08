"use client";

import React from "react";
import { onlineUtilities } from "@/data/onlineUtilities";
import { GITHUB_URL, GITHUB_USERNAME, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

interface StructuredDataProps {
  category: string;
  tool: string;
}

export default function StructuredData({ category, tool }: StructuredDataProps) {
  const utility = onlineUtilities.find((u) => u.slug === tool);
  if (!utility) return null;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: utility.category,
        item: `${SITE_URL}/tools/${category}/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: utility.name,
        item: `${SITE_URL}/tools/${category}/${tool}/`,
      },
    ],
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${utility.name} — ${SITE_NAME}`,
    applicationCategory: `${utility.category}Application`,
    operatingSystem: "Web / All",
    isAccessibleForFree: true,
    url: `${SITE_URL}/tools/${category}/${tool}/`,
    author: {
      "@type": "Person",
      name: GITHUB_USERNAME,
      url: GITHUB_URL,
    },
    offers: {
      "@type": "Offer",
      price: "0.00",
      priceCurrency: "USD",
    },
    description: utility.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
    </>
  );
}
