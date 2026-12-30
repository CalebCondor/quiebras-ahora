import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const BLOG_DB_PATH = path.resolve(process.cwd(), "src/data/blog.db");

const SEED_POSTS = [
  {
    slug: "como-prepararse-consulta-quiebra",
    title: "Cómo prepararse para una consulta de quiebra inicial",
    excerpt:
      "Descubra los documentos esenciales y las preguntas clave que debe preparar para su primera reunión con un abogado de quiebras.",
    directAnswer:
      "Para aprovechar al máximo su consulta inicial de quiebra en Puerto Rico, reúna sus planillas contributivas de los últimos dos años, evidencia de ingresos de los últimos seis meses, estados de cuenta bancarios y una lista actualizada de acreedores. Esta información permite al abogado evaluar si conviene Capítulo 7, Capítulo 13 u otra alternativa.",
    content: `<p>La primera consulta con un abogado de quiebras es un paso crucial hacia su libertad financiera. Estar bien preparado no solo facilitará el proceso, sino que también le dará la tranquilidad de saber que tiene todo bajo control.</p>

<h3>Documentos Esenciales</h3>
<ul>
  <li>Planillas de contribución sobre ingresos de los últimos dos años.</li>
  <li>Evidencia de ingresos de los últimos seis meses (talonarios, certificaciones, etc.).</li>
  <li>Lista detallada de todos sus acreedores y el monto adeudado.</li>
  <li>Estados de cuenta bancarios recientes.</li>
</ul>

<h3>Preguntas Clave para su Abogado</h3>
<p>Es importante que aproveche este espacio para aclarar todas sus dudas. Algunas preguntas recomendadas son:</p>
<ul>
  <li>¿Qué capítulo de la ley de quiebra me conviene más (Capítulo 7 o Capítulo 13)?</li>
  <li>¿Qué pasará con mi casa y mi auto?</li>
  <li>¿Cuánto tiempo durará el proceso completo?</li>
  <li>¿Cuáles son los costos legales y administrativos involucrados?</li>
</ul>

<p>En nuestro bufete, le guiaremos paso a paso para asegurar que su transición sea lo más fluida posible. No deje que el miedo detenga su camino hacia un nuevo comienzo.</p>`,
    date: "10 Feb 2024",
    updatedDate: "30 Dic 2026",
    author: "Lcdo. Ángel Egozcue",
    authorCredentials: "Abogado de Quiebras y CPA",
    legalReviewer: "",
    legalReviewerCredentials: "",
    readingTime: 4,
    image: "/uploads/blog/como-prepararse-consulta-quiebra.webp",
    imageAlt: "Documentos y libros legales para consulta inicial de quiebra",
    category: "Proceso y Costos",
    primaryKeyword: "consulta inicial de quiebra Puerto Rico",
    secondaryKeywords: [
      "documentos para declararse en quiebra",
      "qué llevar al abogado de quiebras",
    ],
    isPillar: false,
    pillarSlug: "",
    relatedSlugs: [
      "capitulo-7-vs-capitulo-13-puerto-rico",
      "como-elegir-abogado-quiebras-puerto-rico",
    ],
    ctaLabel: "Agendar consulta inicial gratis",
    ctaHref: "/home#contacto",
    sources: [
      {
        title: "Tribunal de Quiebras para el Distrito de Puerto Rico",
        url: "https://www.prb.uscourts.gov/",
      },
    ],
    faqs: [],
  },
  {
    slug: "mitos-comunes-quiebra-puerto-rico",
    title: "Mitos comunes sobre la quiebra en Puerto Rico",
    excerpt:
      "Desmitificamos las creencias populares sobre la pérdida de propiedad y el impacto a largo plazo en su crédito.",
    directAnswer:
      "Declararse en quiebra en Puerto Rico no implica automáticamente perder todas sus pertenencias ni destruir su crédito de forma permanente. Las leyes de exenciones, incluida la Ley de Hogar Seguro, pueden proteger bienes esenciales y el proceso suele ser el primer paso estructurado para reconstruir su estabilidad financiera.",
    content: `<p>Existen muchos estigmas y desinformación rodeando el proceso de quiebra en nuestra isla. Hoy queremos desmentir los mitos más comunes para que pueda tomar una decisión informada.</p>

<h3>Mito 1: "Perderé todas mis pertenencias"</h3>
<p>Falso. La ley de quiebras provee exenciones que protegen sus activos básicos, como su residencia principal (Ley del Hogar Seguro), su vehículo de uso diario y sus pertenencias personales esenciales.</p>

<h3>Mito 2: "Mi crédito se destruirá para siempre"</h3>
<p>Al contrario. Aunque la quiebra permanece en su informe crediticio por un tiempo, es el primer paso para reconstruirlo. Muchos de nuestros clientes logran obtener crédito nuevamente en un plazo de dos años si manejan sus finanzas responsablemente después del proceso.</p>

<h3>Mito 3: "Todo el mundo sabrá que me fui a la quiebra"</h3>
<p>Aunque la quiebra es un récord público, no es una información que se anuncie en periódicos o medios masivos como ocurría antaño. Generalmente, solo sus acreedores y el tribunal tendrán conocimiento directo.</p>`,
    date: "05 Feb 2024",
    updatedDate: "30 Dic 2026",
    author: "Lcda. Ada Henriquez",
    authorCredentials: "Abogada Especialista en Quiebras",
    legalReviewer: "",
    legalReviewerCredentials: "",
    readingTime: 4,
    image: "/uploads/blog/mitos-comunes-quiebra-puerto-rico.webp",
    imageAlt: "Balanza de la justicia representando derechos en casos de quiebra",
    category: "Fundamentos y Comparación",
    primaryKeyword: "mitos sobre la quiebra en Puerto Rico",
    secondaryKeywords: [
      "qué pasa con mi crédito en quiebra",
      "perder pertenencias en quiebra",
    ],
    isPillar: false,
    pillarSlug: "",
    relatedSlugs: [
      "proteger-casa-hogar-seguro-quiebra-puerto-rico",
      "capitulo-7-vs-capitulo-13-puerto-rico",
    ],
    ctaLabel: "Solicitar orientación gratuita",
    ctaHref: "/home#contacto",
    sources: [
      {
        title: "11 U.S.C. § 522 — Exenciones Federales",
        url: "https://www.law.cornell.edu/uscode/text/11/522",
      },
      {
        title: "Ley 195-2011 — Ley del Derecho a la Protección del Hogar Principal y el Hogar Familiar",
        url: "https://www.lexjuris.com/lexlex/Leyes2011/lexl2011195.htm",
      },
    ],
    faqs: [],
  },
  {
    slug: "beneficios-reorganizacion-capitulo-13",
    title: "Beneficios de la reorganización bajo el Capítulo 13",
    excerpt:
      "Conozca cómo este proceso puede ayudarle a salvar su hogar y reorganizar sus deudas de manera manejable.",
    directAnswer:
      "La reorganización bajo el Capítulo 13 en Puerto Rico permite a personas con ingresos regulares agrupar sus deudas en un plan de pagos supervisado por el tribunal durante 3 a 5 años, ayudando a frenar ejecuciones hipotecarias, ponerse al día con atrasos y proteger activos esenciales.",
    content: `<p>El Capítulo 13 es una herramienta poderosa para proteger su hogar y reorganizar sus finanzas sin perder sus activos. A diferencia del Capítulo 7, este permite crear un plan de pago estructurado.</p>

<h3>Protección contra Ejecuciones Hipotecarias</h3>
<p>Uno de los mayores beneficios es la paralización automática de cualquier proceso de ejecución. Esto le da la oportunidad de ponerse al día con los pagos atrasados a través de un plan de 3 a 5 años.</p>

<h3>Consolidación de Deudas</h3>
<p>Bajo el Capítulo 13, usted consolida sus deudas en un solo pago mensual que es ajustado a su realidad económica. En muchos casos, los intereses se eliminan o reducen drásticamente.</p>

<h3>Preservación de su Patrimonio</h3>
<p>Este capítulo permite retener propiedades que podrían estar en riesgo bajo otros procedimientos legales, dándole la estabilidad que su familia merece.</p>`,
    date: "28 Ene 2024",
    updatedDate: "30 Dic 2026",
    author: "Lcdo. Ángel Egozcue",
    authorCredentials: "Abogado de Quiebras y CPA",
    legalReviewer: "",
    legalReviewerCredentials: "",
    readingTime: 4,
    image: "/uploads/blog/beneficios-reorganizacion-capitulo-13.webp",
    imageAlt: "Firma de plan de reorganización financiera bajo Capítulo 13",
    category: "Capítulo 13",
    primaryKeyword: "beneficios del Capítulo 13 Puerto Rico",
    secondaryKeywords: [
      "reorganización de deudas Puerto Rico",
      "plan de pagos Capítulo 13",
    ],
    isPillar: false,
    pillarSlug: "",
    relatedSlugs: [
      "ejecucion-hipotecaria-capitulo-13-puerto-rico",
      "capitulo-7-vs-capitulo-13-puerto-rico",
    ],
    ctaLabel: "Evaluar un plan bajo Capítulo 13",
    ctaHref: "/home#contacto",
    sources: [
      {
        title: "U.S. Courts — Chapter 13 Bankruptcy Basics",
        url: "https://www.uscourts.gov/court-programs/bankruptcy/bankruptcy-basics/chapter-13-bankruptcy-basics",
      },
      {
        title: "11 U.S.C. § 1322 — Contents of Plan",
        url: "https://www.law.cornell.edu/uscode/text/11/1322",
      },
    ],
    faqs: [],
  },
];

let dbInstance = null;

export function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadingTime(html) {
  const text = String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = text ? text.split(" ").length : 0;
  return Math.max(1, Math.round(words / 200));
}

function parseJsonArray(raw, fallback = []) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeStringArray(value) {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  return list.map((item) => String(item || "").trim()).filter(Boolean);
}

function sanitizeSources(value) {
  const list = parseJsonArray(value, []);
  return list
    .map((item) => ({
      title: String(item?.title || "").trim(),
      url: String(item?.url || "").trim(),
    }))
    .filter((item) => item.title && item.url);
}

function sanitizeFaqs(value) {
  const list = parseJsonArray(value, []);
  return list
    .map((item) => ({
      question: String(item?.question || "").trim(),
      answer: String(item?.answer || "").trim(),
    }))
    .filter((item) => item.question && item.answer);
}

export function sanitizePost(input) {
  const content = String(input.content || "").trim();
  const rawReadingTime = Number(input.readingTime);
  const readingTime =
    Number.isFinite(rawReadingTime) && rawReadingTime > 0
      ? Math.round(rawReadingTime)
      : estimateReadingTime(content);

  return {
    slug: slugify(input.slug || input.title),
    title: String(input.title || "").trim(),
    excerpt: String(input.excerpt || "").trim(),
    directAnswer: String(input.directAnswer || "").trim(),
    content,
    date: String(input.date || "").trim(),
    updatedDate: String(input.updatedDate || "").trim(),
    author: String(input.author || "").trim(),
    authorCredentials: String(input.authorCredentials || "").trim(),
    legalReviewer: String(input.legalReviewer || "").trim(),
    legalReviewerCredentials: String(input.legalReviewerCredentials || "").trim(),
    readingTime,
    image: String(input.image || "").trim(),
    imageAlt: String(input.imageAlt || "").trim(),
    category: String(input.category || "").trim(),
    primaryKeyword: String(input.primaryKeyword || "").trim(),
    secondaryKeywords: sanitizeStringArray(input.secondaryKeywords),
    isPillar: Boolean(input.isPillar),
    pillarSlug: slugify(input.pillarSlug || ""),
    relatedSlugs: sanitizeStringArray(input.relatedSlugs).map(slugify).filter(Boolean),
    ctaLabel: String(input.ctaLabel || "").trim(),
    ctaHref: String(input.ctaHref || "").trim(),
    sources: sanitizeSources(input.sources),
    faqs: sanitizeFaqs(input.faqs),
  };
}

export function validatePost(post) {
  if (!post.title) return "El título es obligatorio.";
  if (!post.slug) return "El slug es obligatorio.";
  if (!post.excerpt) return "El extracto es obligatorio.";
  if (!post.content) return "El contenido es obligatorio.";
  if (!post.author) return "El autor es obligatorio.";
  if (!post.category) return "La categoría es obligatoria.";
  if (!post.date) return "La fecha es obligatoria.";
  if (!/^\d{1,2}\s+[A-Za-zÁÉÍÓÚáéíóúñÑ]+\s+\d{4}$/.test(post.date.trim())) {
    return "La fecha debe tener el formato: 30 Dic 2026.";
  }
  if (post.updatedDate && !/^\d{1,2}\s+[A-Za-zÁÉÍÓÚáéíóúñÑ]+\s+\d{4}$/.test(post.updatedDate.trim())) {
    return "La fecha de actualización debe tener el formato: 30 Dic 2026.";
  }
  return null;
}

const MIGRATION_COLUMNS = [
  ["image", "TEXT NOT NULL DEFAULT ''"],
  ["image_alt", "TEXT NOT NULL DEFAULT ''"],
  ["direct_answer", "TEXT NOT NULL DEFAULT ''"],
  ["updated_date", "TEXT NOT NULL DEFAULT ''"],
  ["author_credentials", "TEXT NOT NULL DEFAULT ''"],
  ["legal_reviewer", "TEXT NOT NULL DEFAULT ''"],
  ["legal_reviewer_credentials", "TEXT NOT NULL DEFAULT ''"],
  ["reading_time", "INTEGER NOT NULL DEFAULT 4"],
  ["primary_keyword", "TEXT NOT NULL DEFAULT ''"],
  ["secondary_keywords", "TEXT NOT NULL DEFAULT '[]'"],
  ["is_pillar", "INTEGER NOT NULL DEFAULT 0"],
  ["pillar_slug", "TEXT NOT NULL DEFAULT ''"],
  ["related_slugs", "TEXT NOT NULL DEFAULT '[]'"],
  ["cta_label", "TEXT NOT NULL DEFAULT ''"],
  ["cta_href", "TEXT NOT NULL DEFAULT ''"],
  ["sources", "TEXT NOT NULL DEFAULT '[]'"],
  ["faqs", "TEXT NOT NULL DEFAULT '[]'"],
];

function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(BLOG_DB_PATH), { recursive: true });
  const db = new DatabaseSync(BLOG_DB_PATH);

  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      direct_answer TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      updated_date TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL,
      author_credentials TEXT NOT NULL DEFAULT '',
      legal_reviewer TEXT NOT NULL DEFAULT '',
      legal_reviewer_credentials TEXT NOT NULL DEFAULT '',
      reading_time INTEGER NOT NULL DEFAULT 4,
      image TEXT NOT NULL DEFAULT '',
      image_alt TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      primary_keyword TEXT NOT NULL DEFAULT '',
      secondary_keywords TEXT NOT NULL DEFAULT '[]',
      is_pillar INTEGER NOT NULL DEFAULT 0,
      pillar_slug TEXT NOT NULL DEFAULT '',
      related_slugs TEXT NOT NULL DEFAULT '[]',
      cta_label TEXT NOT NULL DEFAULT '',
      cta_href TEXT NOT NULL DEFAULT '',
      sources TEXT NOT NULL DEFAULT '[]',
      faqs TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe automatic migrations for existing databases
  const existingCols = new Set(
    db
      .prepare("PRAGMA table_info(blog_posts)")
      .all()
      .map((col) => String(col.name))
  );
  for (const [colName, colDef] of MIGRATION_COLUMNS) {
    if (!existingCols.has(colName)) {
      db.exec(`ALTER TABLE blog_posts ADD COLUMN ${colName} ${colDef}`);
    }
  }

  const countRow = db.prepare("SELECT COUNT(*) as total FROM blog_posts").get();
  if (!countRow || Number(countRow.total) === 0) {
    const insert = db.prepare(INSERT_SQL);
    for (const raw of [...SEED_POSTS].reverse()) {
      const post = sanitizePost(raw);
      insert.run(...toInsertParams(post));
    }
  }

  dbInstance = db;
  return db;
}

const SELECT_COLUMNS = `
  id, slug, title, excerpt, direct_answer, content, date, updated_date,
  author, author_credentials, legal_reviewer, legal_reviewer_credentials,
  reading_time, image, image_alt, category, primary_keyword, secondary_keywords,
  is_pillar, pillar_slug, related_slugs, cta_label, cta_href, sources, faqs
`;

const INSERT_SQL = `
  INSERT INTO blog_posts (
    slug, title, excerpt, direct_answer, content, date, updated_date,
    author, author_credentials, legal_reviewer, legal_reviewer_credentials,
    reading_time, image, image_alt, category, primary_keyword, secondary_keywords,
    is_pillar, pillar_slug, related_slugs, cta_label, cta_href, sources, faqs
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

const UPDATE_SQL = `
  UPDATE blog_posts
  SET slug = ?, title = ?, excerpt = ?, direct_answer = ?, content = ?, date = ?, updated_date = ?,
      author = ?, author_credentials = ?, legal_reviewer = ?, legal_reviewer_credentials = ?,
      reading_time = ?, image = ?, image_alt = ?, category = ?, primary_keyword = ?, secondary_keywords = ?,
      is_pillar = ?, pillar_slug = ?, related_slugs = ?, cta_label = ?, cta_href = ?, sources = ?, faqs = ?,
      updated_at = datetime('now')
  WHERE id = ?
`;

function toInsertParams(post) {
  return [
    post.slug,
    post.title,
    post.excerpt,
    post.directAnswer,
    post.content,
    post.date,
    post.updatedDate,
    post.author,
    post.authorCredentials,
    post.legalReviewer,
    post.legalReviewerCredentials,
    post.readingTime,
    post.image,
    post.imageAlt,
    post.category,
    post.primaryKeyword,
    JSON.stringify(post.secondaryKeywords),
    post.isPillar ? 1 : 0,
    post.pillarSlug,
    JSON.stringify(post.relatedSlugs),
    post.ctaLabel,
    post.ctaHref,
    JSON.stringify(post.sources),
    JSON.stringify(post.faqs),
  ];
}

function mapRow(row) {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    directAnswer: String(row.direct_answer || ""),
    content: String(row.content),
    date: String(row.date),
    updatedDate: String(row.updated_date || ""),
    author: String(row.author),
    authorCredentials: String(row.author_credentials || ""),
    legalReviewer: String(row.legal_reviewer || ""),
    legalReviewerCredentials: String(row.legal_reviewer_credentials || ""),
    readingTime: Number(row.reading_time) || estimateReadingTime(row.content),
    image: String(row.image || ""),
    imageAlt: String(row.image_alt || ""),
    category: String(row.category),
    primaryKeyword: String(row.primary_keyword || ""),
    secondaryKeywords: parseJsonArray(row.secondary_keywords, []),
    isPillar: Boolean(row.is_pillar),
    pillarSlug: String(row.pillar_slug || ""),
    relatedSlugs: parseJsonArray(row.related_slugs, []),
    ctaLabel: String(row.cta_label || ""),
    ctaHref: String(row.cta_href || ""),
    sources: sanitizeSources(row.sources),
    faqs: sanitizeFaqs(row.faqs),
  };
}

export function getAllPosts() {
  const db = getDb();
  const rows = db
    .prepare(`SELECT ${SELECT_COLUMNS} FROM blog_posts ORDER BY id DESC`)
    .all();
  return rows.map(mapRow);
}

export function getPostBySlug(slug) {
  const db = getDb();
  const row = db
    .prepare(`SELECT ${SELECT_COLUMNS} FROM blog_posts WHERE slug = ?`)
    .get(slug);
  return row ? mapRow(row) : null;
}

export function createPost(input) {
  const db = getDb();
  const post = sanitizePost(input);
  const error = validatePost(post);
  if (error) {
    const err = new Error(error);
    err.statusCode = 400;
    throw err;
  }

  const existing = getPostBySlug(post.slug);
  if (existing) {
    const err = new Error(`Ya existe un artículo con el slug "${post.slug}".`);
    err.statusCode = 409;
    throw err;
  }

  const result = db.prepare(INSERT_SQL).run(...toInsertParams(post));

  return {
    post: { id: Number(result.lastInsertRowid), ...post },
    posts: getAllPosts(),
  };
}

export function updatePost(originalSlug, input) {
  const db = getDb();
  const post = sanitizePost(input);
  const error = validatePost(post);
  if (error) {
    const err = new Error(error);
    err.statusCode = 400;
    throw err;
  }

  const current = getPostBySlug(originalSlug);
  if (!current) {
    const err = new Error("Artículo no encontrado.");
    err.statusCode = 404;
    throw err;
  }

  if (post.slug !== originalSlug) {
    const conflict = getPostBySlug(post.slug);
    if (conflict) {
      const err = new Error(
        `Ya existe otro artículo con el slug "${post.slug}".`
      );
      err.statusCode = 409;
      throw err;
    }
  }

  db.prepare(UPDATE_SQL).run(...toInsertParams(post), current.id);

  return {
    post: { id: current.id, ...post },
    posts: getAllPosts(),
  };
}

export function deletePost(slug) {
  const db = getDb();
  const result = db.prepare("DELETE FROM blog_posts WHERE slug = ?").run(slug);
  if (result.changes === 0) {
    const err = new Error("Artículo no encontrado.");
    err.statusCode = 404;
    throw err;
  }

  return {
    deleted: slug,
    posts: getAllPosts(),
  };
}

export function replaceAllPosts(items) {
  if (!Array.isArray(items)) {
    const err = new Error("El archivo debe contener un arreglo de artículos.");
    err.statusCode = 400;
    throw err;
  }

  const sanitized = items.map(sanitizePost);
  const slugs = new Set();

  for (const item of sanitized) {
    const validationError = validatePost(item);
    if (validationError) {
      const err = new Error(
        `Artículo "${item.title || "sin título"}": ${validationError}`
      );
      err.statusCode = 400;
      throw err;
    }
    if (slugs.has(item.slug)) {
      const err = new Error(`Slug duplicado en el archivo: "${item.slug}".`);
      err.statusCode = 400;
      throw err;
    }
    slugs.add(item.slug);
  }

  const db = getDb();
  db.exec("BEGIN TRANSACTION");
  try {
    db.exec("DELETE FROM blog_posts");
    const insert = db.prepare(INSERT_SQL);
    for (const item of [...sanitized].reverse()) {
      insert.run(...toInsertParams(item));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return getAllPosts();
}
