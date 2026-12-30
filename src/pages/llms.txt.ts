import type { APIRoute } from "astro";
import { getBlogPosts } from "../data/blog";
import {
  ATTORNEYS,
  DIRECT_PHONE_DISPLAY,
  FAQS,
  LEGAL_NAME,
  OFFICES,
  SITE_NAME,
  SITE_URL,
  toAbsoluteUrl,
} from "../lib/seo";

export const GET: APIRoute = () => {
  const posts = getBlogPosts();

  const content = `# ${SITE_NAME}

> Bufete de abogados especialistas en derecho de quiebras en Puerto Rico con más de 33 años de experiencia ayudando a individuos, familias y negocios mediante liquidación de deudas (Capítulo 7) y reorganización financiera (Capítulo 13). Consulta inicial gratuita y sin compromiso.

## Información General del Bufete
- **Nombre legal:** ${LEGAL_NAME}
- **Sitio web:** ${SITE_URL}
- **Jurisdicción:** Puerto Rico (Tribunal de Quiebras de los Estados Unidos para el Distrito de Puerto Rico)
- **Línea directa y WhatsApp:** ${DIRECT_PHONE_DISPLAY}
- **Horarios:** Lunes a Viernes 8:00 AM - 5:00 PM · Sábados 8:00 AM - 12:00 PM · Domingos cerrado
- **Principio ético:** Si la quiebra no es la mejor opción para el cliente, no se la recomendamos.

## Abogados Principales
${ATTORNEYS.map((a) => `- **${a.name}** — ${a.jobTitle}. ${a.description}`).join("\n")}

## Servicios Legales de Quiebras
- **Liquidación de Deudas (Capítulo 7):** Eliminación legal de deudas no aseguradas (tarjetas de crédito, préstamos personales, deudas médicas) para recuperar estabilidad financiera y volver a calificar para hogar o vehículo.
- **Reorganización de Deudas (Capítulo 13):** Planes de pago estructurados de 3 a 5 años para detener ejecuciones hipotecarias, proteger la residencia principal (Ley del Hogar Seguro), conservar el automóvil y consolidar deudas.
- **Consulta Inicial Gratuita:** Orientación legal confidencial y evaluación personalizada sin costo.

## Sedes en Puerto Rico
${OFFICES.map(
  (o) =>
    `- **${o.city}:** ${o.streetAddress}, ${o.city}, PR — Teléfono principal: ${o.displayPhone}`
).join("\n")}
- Atención adicional en **Arecibo** y toda la isla de Puerto Rico.

## Páginas Clave
- [Directorio de Oficinas y Orientación Gratuita](${toAbsoluteUrl("/")})
- [Página Principal del Bufete](${toAbsoluteUrl("/home")})
- [Blog Legal sobre Quiebras en Puerto Rico](${toAbsoluteUrl("/blog")})
- [Versión Completa para LLMs (artículos completos)](${toAbsoluteUrl("/llms-full.txt")})
- [Sitemap XML](${toAbsoluteUrl("/sitemap.xml")})

## Artículos Recientes del Blog
${posts
  .map(
    (p) =>
      `- [${p.title}](${toAbsoluteUrl(`/blog/${p.slug}`)}) (${p.category}, ${p.date}, por ${p.author}): ${p.excerpt}`
  )
  .join("\n")}

## Preguntas Frecuentes (FAQ)
${FAQS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
