import type { BlogPost } from "../data/blog";

export const SITE_URL = "https://quiebrasahora.com";
export const SITE_NAME = "Quiebras Ahora";
export const LEGAL_NAME = "Bufete Lcdo. Ángel M. Egozcue & Lcda. Ada N. Henriquez — Quiebras Ahora";
export const DEFAULT_TITLE =
  "Quiebras Ahora | Abogados de Quiebras en Puerto Rico (Capítulo 7 y 13)";
export const DEFAULT_DESCRIPTION =
  "Bufete de abogados especialistas en derecho de quiebras en Puerto Rico con más de 33 años de experiencia. Liquidación (Capítulo 7) y reorganización de deudas (Capítulo 13). Consulta inicial gratis en San Juan, Bayamón y Caguas.";
export const DEFAULT_KEYWORDS =
  "abogados de quiebras Puerto Rico, quiebra Capítulo 7 Puerto Rico, quiebra Capítulo 13 Puerto Rico, liquidación de deudas, reorganización de deudas, Ley del Hogar Seguro, detener ejecución hipotecaria Puerto Rico, consulta gratis quiebra, San Juan, Bayamón, Caguas, Arecibo, Lcdo. Ángel Egozcue, Lcda. Ada Henriquez";
export const DEFAULT_OG_IMAGE = "/images/hero-consultation.webp";
export const DIRECT_PHONE = "+1-787-634-5208";
export const DIRECT_PHONE_DISPLAY = "+1 (787) 634-5208";

export const GEO_META = {
  region: "US-PR",
  placename: "San Juan, Puerto Rico",
  latitude: 18.4041,
  longitude: -66.1011,
};

export const ATTORNEYS = [
  {
    name: "Lcdo. Ángel M. Egozcue, CPA",
    jobTitle: "Abogado de Quiebras y Contador Público Autorizado (CPA)",
    description:
      "Abogado especialista en derecho de quiebras en Puerto Rico con más de 33 años de trayectoria y formación como CPA.",
  },
  {
    name: "Lcda. Ada N. Henriquez",
    jobTitle: "Abogada Especialista en Quiebras",
    description:
      "Abogada dedicada a la defensa legal financiera, protección de patrimonio y casos de Capítulo 7 y Capítulo 13 en Puerto Rico.",
  },
];

export const OFFICES = [
  {
    name: "Quiebras Ahora — Oficina Área Metro (San Juan)",
    city: "San Juan",
    streetAddress: "Av. San Patricio 785",
    addressRegion: "PR",
    addressCountry: "US",
    telephone: "+1-787-781-5635",
    displayPhone: "(787) 781-5635",
    extraPhones: ["1-800-981-7133", "(787) 273-7143", "(787) 783-6615"],
    latitude: 18.4041,
    longitude: -66.1011,
  },
  {
    name: "Quiebras Ahora — Oficina Bayamón",
    city: "Bayamón",
    streetAddress: "Urb. Riverview, Calle 25 DD16",
    addressRegion: "PR",
    addressCountry: "US",
    telephone: "+1-787-787-4747",
    displayPhone: "(787) 787-4747",
    extraPhones: ["(787) 787-4775", "1-800-664-0088"],
    latitude: 18.3985,
    longitude: -66.1557,
  },
  {
    name: "Quiebras Ahora — Oficina Caguas",
    city: "Caguas",
    streetAddress: "Urb. Santa Juana, Calle 19 # R",
    addressRegion: "PR",
    addressCountry: "US",
    telephone: "+1-787-746-5266",
    displayPhone: "(787) 746-5266",
    extraPhones: ["(787) 746-5288", "1-800-501-0088"],
    latitude: 18.2341,
    longitude: -66.0485,
  },
];

export const FAQS = [
  {
    question: "¿Cuánto cuesta la consulta inicial en Quiebras Ahora?",
    answer:
      "La consulta inicial en Quiebras Ahora es completamente gratuita y sin compromiso. Evaluamos su situación financiera con total ética y confidencialidad; si la quiebra no es la mejor opción para su caso, no se la recomendamos.",
  },
  {
    question: "¿Cuál es la diferencia entre el Capítulo 7 y el Capítulo 13 en Puerto Rico?",
    answer:
      "El Capítulo 7 permite la liquidación y eliminación de deudas no aseguradas (como tarjetas de crédito, préstamos personales y deudas médicas) para empezar de cero. El Capítulo 13 permite reorganizar sus deudas en un plan de pago manejable de 3 a 5 años, ideal para detener ejecuciones hipotecarias y proteger su casa y automóvil.",
  },
  {
    question: "¿Perderé mi casa o mi auto si me acojo a la ley de quiebras en Puerto Rico?",
    answer:
      "No necesariamente. En Puerto Rico existen exenciones legales —incluyendo la Ley del Hogar Seguro— que protegen su residencia principal, su vehículo de uso diario y pertenencias esenciales. Nuestros abogados estructuran el caso para resguardar su patrimonio.",
  },
  {
    question: "¿Dónde tienen oficinas en Puerto Rico?",
    answer:
      "Contamos con oficinas en Área Metro / San Juan (Av. San Patricio 785), Bayamón (Urb. Riverview, Calle 25 DD16) y Caguas (Urb. Santa Juana, Calle 19 # R), además de atención para clientes en Arecibo y toda la isla. Puede llamar o escribir por WhatsApp al +1 (787) 634-5208.",
  },
];

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseSpanishDateToIso(dateStr: string): string | undefined {
  const months: Record<string, string> = {
    ene: "01",
    enero: "01",
    feb: "02",
    febrero: "02",
    mar: "03",
    marzo: "03",
    abr: "04",
    abril: "04",
    may: "05",
    mayo: "05",
    jun: "06",
    junio: "06",
    jul: "07",
    julio: "07",
    ago: "08",
    agosto: "08",
    sep: "09",
    sept: "09",
    septiembre: "09",
    oct: "10",
    octubre: "10",
    nov: "11",
    noviembre: "11",
    dic: "12",
    diciembre: "12",
  };
  const normalizedDate = dateStr
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  const match = normalizedDate.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/i);
  if (!match) return undefined;
  const day = match[1].padStart(2, "0");
  const monthKey = match[2].slice(0, 3).toLowerCase();
  const month = months[monthKey];
  const year = match[3];
  if (!month) return undefined;
  return `${year}-${month}-${day}`;
}

export function buildLegalServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LegalService", "Attorney"],
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    logo: toAbsoluteUrl("/images/logo.png"),
    image: toAbsoluteUrl(DEFAULT_OG_IMAGE),
    description: DEFAULT_DESCRIPTION,
    telephone: DIRECT_PHONE,
    priceRange: "Consulta inicial gratis",
    inLanguage: "es-PR",
    areaServed: [
      { "@type": "AdministrativeArea", name: "Puerto Rico" },
      { "@type": "City", name: "San Juan" },
      { "@type": "City", name: "Bayamón" },
      { "@type": "City", name: "Caguas" },
      { "@type": "City", name: "Arecibo" },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: OFFICES[0].streetAddress,
      addressLocality: OFFICES[0].city,
      addressRegion: OFFICES[0].addressRegion,
      addressCountry: OFFICES[0].addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: GEO_META.latitude,
      longitude: GEO_META.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "08:00",
        closes: "12:00",
      },
    ],
    employee: ATTORNEYS.map((attorney) => ({
      "@type": "Person",
      name: attorney.name,
      jobTitle: attorney.jobTitle,
      description: attorney.description,
    })),
    department: OFFICES.map((office) => ({
      "@type": "LegalService",
      name: office.name,
      telephone: office.telephone,
      address: {
        "@type": "PostalAddress",
        streetAddress: office.streetAddress,
        addressLocality: office.city,
        addressRegion: office.addressRegion,
        addressCountry: office.addressCountry,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: office.latitude,
        longitude: office.longitude,
      },
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios de Derecho de Quiebras en Puerto Rico",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Liquidación de Deudas (Capítulo 7)",
            description:
              "Eliminación legal de deudas no aseguradas en Puerto Rico para recuperar estabilidad financiera.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Reorganización de Deudas (Capítulo 13)",
            description:
              "Planes de pago estructurados de 3 a 5 años para proteger el hogar, detener ejecuciones hipotecarias y conservar el vehículo.",
          },
        },
        {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          itemOffered: {
            "@type": "Service",
            name: "Consulta Inicial Gratuita sobre Quiebras",
            description:
              "Orientación confidencial y sin compromiso con abogados especialistas en quiebras en Puerto Rico.",
          },
        },
      ],
    },
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "es-PR",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url),
    })),
  };
}

export function buildBlogIndexSchema(posts: BlogPost[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    name: `Blog Legal de Quiebras en Puerto Rico | ${SITE_NAME}`,
    description:
      "Artículos, guías prácticas y consejos legales sobre quiebras Capítulo 7 y Capítulo 13, protección de patrimonio y estabilidad financiera en Puerto Rico.",
    url: toAbsoluteUrl("/blog"),
    inLanguage: "es-PR",
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: toAbsoluteUrl(`/blog/${post.slug}`),
      datePublished: parseSpanishDateToIso(post.date),
      author: {
        "@type": "Person",
        name: post.author,
      },
      ...(post.image ? { image: toAbsoluteUrl(post.image) } : {}),
    })),
  };
}

export function buildBlogPostingSchema(post: BlogPost) {
  const url = toAbsoluteUrl(`/blog/${post.slug}`);
  const plainText = stripHtml(post.content);
  const wordCount = plainText ? plainText.split(/\s+/).length : undefined;
  const datePublished = parseSpanishDateToIso(post.date);
  const dateModified = parseSpanishDateToIso(post.updatedDate || post.date);
  const allKeywords = [
    post.primaryKeyword,
    ...(post.secondaryKeywords || []),
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: post.title,
    description: post.excerpt,
    articleSection: post.category,
    inLanguage: "es-PR",
    wordCount,
    ...(allKeywords.length > 0 ? { keywords: allKeywords.join(", ") } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    image: toAbsoluteUrl(post.image || DEFAULT_OG_IMAGE),
    author: {
      "@type": "Person",
      name: post.author,
      ...(post.authorCredentials ? { jobTitle: post.authorCredentials } : {}),
    },
    ...(post.legalReviewer
      ? {
          reviewedBy: {
            "@type": "Person",
            name: post.legalReviewer,
            ...(post.legalReviewerCredentials
              ? { jobTitle: post.legalReviewerCredentials }
              : {}),
          },
        }
      : {}),
    ...(post.sources && post.sources.length > 0
      ? { citation: post.sources.map((s) => s.url) }
      : {}),
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/images/logo.png"),
      },
    },
  };
}

export function buildArticleFaqSchema(post: BlogPost) {
  if (!post.faqs || post.faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
