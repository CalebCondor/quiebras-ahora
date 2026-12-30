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
  stripHtml,
  toAbsoluteUrl,
} from "../lib/seo";

export const GET: APIRoute = () => {
  const posts = getBlogPosts();

  const articlesSection = posts
    .map((post) => {
      const faqBlock =
        post.faqs && post.faqs.length > 0
          ? `\n#### Preguntas Frecuentes\n${post.faqs
              .map((f) => `- **${f.question}** ${f.answer}`)
              .join("\n")}\n`
          : "";
      const sourcesBlock =
        post.sources && post.sources.length > 0
          ? `\n#### Fuentes Oficiales\n${post.sources
              .map((s) => `- [${s.title}](${s.url})`)
              .join("\n")}\n`
          : "";

      return `### ${post.title}
- **URL:** ${toAbsoluteUrl(`/blog/${post.slug}`)}
- **Categoría:** ${post.category}
- **Autor:** ${post.author}${post.authorCredentials ? ` (${post.authorCredentials})` : ""}${
        post.legalReviewer
          ? `\n- **Revisado jurídicamente por:** ${post.legalReviewer}${post.legalReviewerCredentials ? ` (${post.legalReviewerCredentials})` : ""}`
          : ""
      }
- **Fecha de publicación:** ${post.date}${post.updatedDate ? ` · **Última actualización:** ${post.updatedDate}` : ""}
- **Resumen:** ${post.excerpt}${
        post.directAnswer
          ? `\n- **Respuesta directa:** ${post.directAnswer}`
          : ""
      }

${stripHtml(post.content)}
${faqBlock}${sourcesBlock}`;
    })
    .join("\n---\n\n");

  const content = `# ${SITE_NAME} — Documentación Completa (GEO / LLMs)

> ${LEGAL_NAME} — Bufete de abogados especialistas en derecho de quiebras en Puerto Rico con más de 33 años de experiencia.

- **Web:** ${SITE_URL}
- **Línea directa y WhatsApp:** ${DIRECT_PHONE_DISPLAY}
- **Abogados:** ${ATTORNEYS.map((a) => a.name).join(" | ")}
- **Oficinas:** ${OFFICES.map((o) => `${o.city} (${o.streetAddress}, Tel. ${o.displayPhone})`).join(" · ")}

## Preguntas Frecuentes
${FAQS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}

## Biblioteca de Artículos Legales
${articlesSection}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
