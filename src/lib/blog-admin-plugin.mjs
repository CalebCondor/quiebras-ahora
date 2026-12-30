import fs from "node:fs/promises";
import path from "node:path";
import {
  getAllPosts,
  createPost,
  updatePost,
  deletePost,
  replaceAllPosts,
  slugify,
} from "./blog-db.mjs";

const BLOG_UPLOAD_DIR = path.resolve(process.cwd(), "public/uploads/blog");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readBody(req, maxBytes = 8 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      const err = new Error("El archivo supera el tamaño máximo permitido (5 MB).");
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf-8");
  return raw ? JSON.parse(raw) : {};
}

async function handleImageUpload(body) {
  const dataUrl = String(body.dataUrl || "");
  const originalName = String(body.filename || "imagen");

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    const err = new Error("Formato de imagen inválido.");
    err.statusCode = 400;
    throw err;
  }

  const mimeType = match[1].toLowerCase();
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    const err = new Error(
      "Tipo de imagen no soportado. Usa JPG, PNG, WebP, AVIF o GIF."
    );
    err.statusCode = 400;
    throw err;
  }

  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    const err = new Error("El archivo de imagen está vacío.");
    err.statusCode = 400;
    throw err;
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    const err = new Error("La imagen no puede superar los 5 MB.");
    err.statusCode = 413;
    throw err;
  }

  const baseName = path.basename(originalName, path.extname(originalName));
  const safeBase = slugify(baseName) || "blog-imagen";
  const fileName = `${safeBase}-${Date.now()}${ext}`;

  await fs.mkdir(BLOG_UPLOAD_DIR, { recursive: true });
  const destination = path.join(BLOG_UPLOAD_DIR, fileName);

  // Guard against path traversal
  if (!destination.startsWith(BLOG_UPLOAD_DIR + path.sep)) {
    const err = new Error("Ruta de destino inválida.");
    err.statusCode = 400;
    throw err;
  }

  await fs.writeFile(destination, buffer);

  return {
    url: `/uploads/blog/${fileName}`,
    filename: fileName,
    size: buffer.length,
  };
}

/**
 * Plugin de Vite para persistir el CRUD del blog en SQLite (src/data/blog.db)
 * y guardar imágenes subidas en public/uploads/blog/ durante desarrollo (`npm run dev`).
 */
export function blogAdminApiPlugin() {
  return {
    name: "quiebras-ahora-blog-admin-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || "/", "http://localhost");
        if (!url.pathname.startsWith("/api/admin/blog")) {
          return next();
        }

        try {
          const method = (req.method || "GET").toUpperCase();
          const basePath = "/api/admin/blog";
          const rest = url.pathname.slice(basePath.length).replace(/^\/+/, "");

          // POST /api/admin/blog/upload -> guardar imagen en public/uploads/blog/
          if (method === "POST" && rest === "upload") {
            const body = await readBody(req);
            const uploaded = await handleImageUpload(body);
            return sendJson(res, 201, uploaded);
          }

          const targetSlug = rest ? decodeURIComponent(rest) : "";

          // GET /api/admin/blog -> listar todos desde SQLite
          if (method === "GET" && !targetSlug) {
            const posts = getAllPosts();
            return sendJson(res, 200, { posts, mode: "sqlite" });
          }

          // POST /api/admin/blog -> crear artículo o importar respaldo JSON
          if (method === "POST" && !targetSlug) {
            const body = await readBody(req);

            if (Array.isArray(body.posts)) {
              const posts = replaceAllPosts(body.posts);
              return sendJson(res, 200, { posts });
            }

            const result = createPost(body);
            return sendJson(res, 201, result);
          }

          // PUT /api/admin/blog/:slug -> actualizar artículo
          if (method === "PUT" && targetSlug) {
            const body = await readBody(req);
            const result = updatePost(targetSlug, body);
            return sendJson(res, 200, result);
          }

          // DELETE /api/admin/blog/:slug -> eliminar artículo
          if (method === "DELETE" && targetSlug) {
            const result = deletePost(targetSlug);
            return sendJson(res, 200, result);
          }

          return sendJson(res, 405, { error: "Método no permitido." });
        } catch (error) {
          const status =
            typeof error?.statusCode === "number" ? error.statusCode : 500;
          const message =
            error instanceof Error ? error.message : "Error interno del servidor.";
          return sendJson(res, status, { error: message });
        }
      });
    },
  };
}
