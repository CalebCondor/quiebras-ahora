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
    author: "Lcdo. Ángel Egozcue",
    image: "/uploads/blog/como-prepararse-consulta-quiebra.webp",
    category: "Consejos Legales",
  },
  {
    slug: "mitos-comunes-quiebra-puerto-rico",
    title: "Mitos comunes sobre la quiebra en Puerto Rico",
    excerpt:
      "Desmitificamos las creencias populares sobre la pérdida de propiedad y el impacto a largo plazo en su crédito.",
    content: `<p>Existen muchos estigmas y desinformación rodeando el proceso de quiebra en nuestra isla. Hoy queremos desmentir los mitos más comunes para que pueda tomar una decisión informada.</p>

<h3>Mito 1: "Perderé todas mis pertenencias"</h3>
<p>Falso. La ley de quiebras provee exenciones que protegen sus activos básicos, como su residencia principal (Ley del Hogar Seguro), su vehículo de uso diario y sus pertenencias personales esenciales.</p>

<h3>Mito 2: "Mi crédito se destruirá para siempre"</h3>
<p>Al contrario. Aunque la quiebra permanece en su informe crediticio por un tiempo, es el primer paso para reconstruirlo. Muchos de nuestros clientes logran obtener crédito nuevamente en un plazo de dos años si manejan sus finanzas responsablemente después del proceso.</p>

<h3>Mito 3: "Todo el mundo sabrá que me fui a la quiebra"</h3>
<p>Aunque la quiebra es un récord público, no es una información que se anuncie en periódicos o medios masivos como ocurría antaño. Generalmente, solo sus acreedores y el tribunal tendrán conocimiento directo.</p>`,
    date: "05 Feb 2024",
    author: "Lcda. Ada Henriquez",
    image: "/uploads/blog/mitos-comunes-quiebra-puerto-rico.webp",
    category: "Educación",
  },
  {
    slug: "beneficios-reorganizacion-capitulo-13",
    title: "Beneficios de la reorganización bajo el Capítulo 13",
    excerpt:
      "Conozca cómo este proceso puede ayudarle a salvar su hogar y reorganizar sus deudas de manera manejable.",
    content: `<p>El Capítulo 13 es una herramienta poderosa para proteger su hogar y reorganizar sus finanzas sin perder sus activos. A diferencia del Capítulo 7, este permite crear un plan de pago estructurado.</p>

<h3>Protección contra Ejecuciones Hipotecarias</h3>
<p>Uno de los mayores beneficios es la paralización automática de cualquier proceso de ejecución. Esto le da la oportunidad de ponerse al día con los pagos atrasados a través de un plan de 3 a 5 años.</p>

<h3>Consolidación de Deudas</h3>
<p>Bajo el Capítulo 13, usted consolida sus deudas en un solo pago mensual que es ajustado a su realidad económica. En muchos casos, los intereses se eliminan o reducen drásticamente.</p>

<h3>Preservación de su Patrimonio</h3>
<p>Este capítulo permite retener propiedades que podrían estar en riesgo bajo otros procedimientos legales, dándole la estabilidad que su familia merece.</p>`,
    date: "28 Ene 2024",
    author: "Lcdo. Ángel Egozcue",
    image: "/uploads/blog/beneficios-reorganizacion-capitulo-13.webp",
    category: "Capítulo 13",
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

export function sanitizePost(input) {
  return {
    slug: slugify(input.slug || input.title),
    title: String(input.title || "").trim(),
    excerpt: String(input.excerpt || "").trim(),
    content: String(input.content || "").trim(),
    date: String(input.date || "").trim(),
    author: String(input.author || "").trim(),
    image: String(input.image || "").trim(),
    category: String(input.category || "").trim(),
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
  return null;
}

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
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      author TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migration for existing databases without `image` column
  const columns = db.prepare("PRAGMA table_info(blog_posts)").all();
  const hasImageColumn = columns.some((col) => col.name === "image");
  if (!hasImageColumn) {
    db.exec("ALTER TABLE blog_posts ADD COLUMN image TEXT NOT NULL DEFAULT ''");
  }

  const countRow = db.prepare("SELECT COUNT(*) as total FROM blog_posts").get();
  if (!countRow || Number(countRow.total) === 0) {
    const insert = db.prepare(`
      INSERT INTO blog_posts (slug, title, excerpt, content, date, author, image, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const post of [...SEED_POSTS].reverse()) {
      insert.run(
        post.slug,
        post.title,
        post.excerpt,
        post.content,
        post.date,
        post.author,
        post.image,
        post.category
      );
    }
  }

  dbInstance = db;
  return db;
}

function mapRow(row) {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    content: String(row.content),
    date: String(row.date),
    author: String(row.author),
    image: String(row.image || ""),
    category: String(row.category),
  };
}

export function getAllPosts() {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, slug, title, excerpt, content, date, author, image, category FROM blog_posts ORDER BY id DESC"
    )
    .all();
  return rows.map(mapRow);
}

export function getPostBySlug(slug) {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, slug, title, excerpt, content, date, author, image, category FROM blog_posts WHERE slug = ?"
    )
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

  const result = db
    .prepare(`
      INSERT INTO blog_posts (slug, title, excerpt, content, date, author, image, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      post.slug,
      post.title,
      post.excerpt,
      post.content,
      post.date,
      post.author,
      post.image,
      post.category
    );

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

  db.prepare(`
    UPDATE blog_posts
    SET slug = ?, title = ?, excerpt = ?, content = ?, date = ?, author = ?, image = ?, category = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    post.slug,
    post.title,
    post.excerpt,
    post.content,
    post.date,
    post.author,
    post.image,
    post.category,
    current.id
  );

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
    const insert = db.prepare(`
      INSERT INTO blog_posts (slug, title, excerpt, content, date, author, image, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of [...sanitized].reverse()) {
      insert.run(
        item.slug,
        item.title,
        item.excerpt,
        item.content,
        item.date,
        item.author,
        item.image,
        item.category
      );
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return getAllPosts();
}
