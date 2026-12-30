"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Copy,
  Download,
  Upload,
  X,
  Eye,
  Code2,
  CheckCircle2,
  AlertCircle,
  FileText,
  FolderOpen,
  Users,
  Calendar,
  Database,
  Heading3,
  List,
  Bold,
  Quote,
  Pilcrow,
  RefreshCw,
  ImagePlus,
  Loader2,
} from "lucide-react";
import type { BlogPost } from "@/data/blog";

interface BlogAdminPanelProps {
  initialPosts: BlogPost[];
}

type StorageMode = "checking" | "sqlite" | "local";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const STORAGE_KEY = "quiebras-ahora:blog-posts";

const DEFAULT_CATEGORIES = [
  "Consejos Legales",
  "Educación",
  "Capítulo 13",
  "Capítulo 7",
];

const DEFAULT_AUTHORS = [
  "Lcdo. Ángel Egozcue",
  "Lcda. Ada Henriquez",
];

const MONTHS_ES = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

function formatTodayEs(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = MONTHS_ES[now.getMonth()];
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyPost(): BlogPost {
  return {
    slug: "",
    title: "",
    excerpt: "",
    content:
      "<p>Escriba aquí la introducción del artículo...</p>\n\n<h3>Subtítulo principal</h3>\n<p>Desarrolle aquí el contenido legal.</p>",
    date: formatTodayEs(),
    author: DEFAULT_AUTHORS[0],
    image: "",
    category: DEFAULT_CATEGORIES[0],
  };
}

export function BlogAdminPanel({ initialPosts }: BlogAdminPanelProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [storageMode, setStorageMode] = useState<StorageMode>("checking");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | null>(
    null
  );
  const [formData, setFormData] = useState<BlogPost>(createEmptyPost);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [editorTab, setEditorTab] = useState<"edit" | "preview">("edit");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation modal
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageUploadInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4200);
  };

  // Detect SQLite API vs static browser fallback
  useEffect(() => {
    let active = true;

    async function initStorage() {
      try {
        const res = await fetch("/api/admin/blog", {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("API no disponible");
        const data = await res.json();
        if (active && Array.isArray(data.posts)) {
          setPosts(data.posts);
          setStorageMode("sqlite");
          return;
        }
      } catch {
        // Fallback to localStorage for static deployments
      }

      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setPosts(parsed);
          }
        }
      } catch {
        // Ignore invalid localStorage
      }
      setStorageMode("local");
    }

    initStorage();
    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const persistLocal = (nextPosts: BlogPost[]) => {
    setPosts(nextPosts);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
    } catch {
      // Ignore quota errors
    }
  };

  // Derived data
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      const cat = post.category || "Sin categoría";
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const allCategorySuggestions = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  const allAuthorSuggestions = useMemo(() => {
    const set = new Set<string>(DEFAULT_AUTHORS);
    posts.forEach((p) => {
      if (p.author) set.add(p.author);
    });
    return Array.from(set);
  }, [posts]);

  const uniqueAuthorsCount = useMemo(() => {
    return new Set(posts.map((p) => p.author).filter(Boolean)).size;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "Todas" || post.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [posts, searchQuery, selectedCategory]);

  // Open create modal
  const handleOpenCreate = () => {
    setEditingOriginalSlug(null);
    setFormData(createEmptyPost());
    setSlugManuallyEdited(false);
    setEditorTab("edit");
    setFormError(null);
    setEditorOpen(true);
  };

  // Open edit modal
  const handleOpenEdit = (post: BlogPost) => {
    setEditingOriginalSlug(post.slug);
    setFormData({ ...post });
    setSlugManuallyEdited(true);
    setEditorTab("edit");
    setFormError(null);
    setEditorOpen(true);
  };

  // Duplicate post directly into create modal
  const handleDuplicate = (post: BlogPost) => {
    const baseSlug = `${post.slug}-copia`;
    let candidate = baseSlug;
    let counter = 2;
    while (posts.some((p) => p.slug === candidate)) {
      candidate = `${baseSlug}-${counter++}`;
    }

    setEditingOriginalSlug(null);
    setFormData({
      slug: candidate,
      title: `${post.title} (Copia)`,
      excerpt: post.excerpt,
      content: post.content,
      date: formatTodayEs(),
      author: post.author,
      image: post.image || "",
      category: post.category,
    });
    setSlugManuallyEdited(true);
    setEditorTab("edit");
    setFormError(null);
    setEditorOpen(true);
  };

  // Field updates
  const handleTitleChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      title: value,
      slug: !slugManuallyEdited ? slugify(value) : prev.slug,
    }));
  };

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true);
    setFormData((prev) => ({ ...prev, slug: value }));
  };

  const insertHtmlSnippet = (before: string, after = "", placeholder = "") => {
    const textarea = contentTextareaRef.current;
    if (!textarea) {
      setFormData((prev) => ({
        ...prev,
        content: `${prev.content}\n${before}${placeholder}${after}`,
      }));
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = formData.content.slice(start, end) || placeholder;
    const nextValue =
      formData.content.slice(0, start) +
      before +
      selected +
      after +
      formData.content.slice(end);

    setFormData((prev) => ({ ...prev, content: nextValue }));

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart = start + before.length;
      textarea.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  // Upload image to public/uploads/blog/
  const uploadImageFile = async (file: File) => {
    setFormError(null);

    if (!file.type.startsWith("image/")) {
      setFormError("Selecciona un archivo de imagen válido (JPG, PNG, WebP, AVIF o GIF).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("La imagen supera el límite máximo de 5 MB.");
      return;
    }

    setIsUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
        reader.readAsDataURL(file);
      });

      if (storageMode === "sqlite") {
        const res = await fetch("/api/admin/blog/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            dataUrl,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "No se pudo subir la imagen.");
        }
        setFormData((prev) => ({ ...prev, image: data.url }));
        showToast("success", `Imagen guardada en public${data.url}`);
      } else {
        // Static browser fallback
        setFormData((prev) => ({ ...prev, image: dataUrl }));
        showToast("success", "Imagen cargada en vista previa local.");
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Error al subir la imagen."
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadImageFile(file);
  };

  const handleImageDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await uploadImageFile(file);
  };

  // Save (Create or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload: BlogPost = {
      slug: slugify(formData.slug || formData.title),
      title: formData.title.trim(),
      excerpt: formData.excerpt.trim(),
      content: formData.content.trim(),
      date: formData.date.trim(),
      author: formData.author.trim(),
      image: (formData.image || "").trim(),
      category: formData.category.trim(),
    };

    if (!payload.title) return setFormError("El título es obligatorio.");
    if (!payload.slug) return setFormError("El slug es obligatorio.");
    if (!payload.category) return setFormError("La categoría es obligatoria.");
    if (!payload.author) return setFormError("El autor es obligatorio.");
    if (!payload.date) return setFormError("La fecha es obligatoria.");
    if (!payload.excerpt) return setFormError("El extracto es obligatorio.");
    if (!payload.content) return setFormError("El contenido HTML es obligatorio.");

    const isEditing = editingOriginalSlug !== null;
    const duplicateSlug = posts.some(
      (p) => p.slug === payload.slug && p.slug !== editingOriginalSlug
    );
    if (duplicateSlug) {
      return setFormError(`Ya existe un artículo con el slug "${payload.slug}".`);
    }

    setIsSaving(true);
    try {
      if (storageMode === "sqlite") {
        const endpoint = isEditing
          ? `/api/admin/blog/${encodeURIComponent(editingOriginalSlug)}`
          : "/api/admin/blog";

        const res = await fetch(endpoint, {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "No se pudo guardar el artículo.");
        }

        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      } else {
        const nextPosts = isEditing
          ? posts.map((p) => (p.slug === editingOriginalSlug ? payload : p))
          : [payload, ...posts];
        persistLocal(nextPosts);
      }

      setEditorOpen(false);
      showToast(
        "success",
        isEditing
          ? `Artículo "${payload.title}" actualizado en SQLite.`
          : `Artículo "${payload.title}" guardado en SQLite.`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Ocurrió un error al guardar."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete
  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setIsDeleting(true);

    try {
      if (storageMode === "sqlite") {
        const res = await fetch(
          `/api/admin/blog/${encodeURIComponent(postToDelete.slug)}`,
          { method: "DELETE" }
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "No se pudo eliminar el artículo.");
        }
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      } else {
        const nextPosts = posts.filter((p) => p.slug !== postToDelete.slug);
        persistLocal(nextPosts);
      }

      showToast("success", `Artículo "${postToDelete.title}" eliminado.`);
      setPostToDelete(null);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Error al eliminar el artículo."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Export JSON backup
  const handleExportJson = () => {
    const cleanPosts = posts.map(({ id: _id, ...rest }) => rest);
    const blob = new Blob([JSON.stringify(cleanPosts, null, 2) + "\n"], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blog-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "Respaldo blog-backup.json descargado.");
  };

  // Import JSON backup into SQLite
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        throw new Error("El JSON debe contener un arreglo de artículos.");
      }

      if (storageMode === "sqlite") {
        const res = await fetch("/api/admin/blog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ posts: parsed }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Error al importar el archivo.");
        }
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      } else {
        persistLocal(parsed as BlogPost[]);
      }

      showToast(
        "success",
        `Se importaron ${parsed.length} artículos en SQLite.`
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "No se pudo leer el archivo JSON."
      );
    }
  };

  return (
    <div className="min-h-screen bg-surface-light text-foreground flex flex-col">
      {/* Top Admin Navbar */}
      <header className="sticky top-0 z-40 bg-surface-dark text-white border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a
              href="/home"
              className="flex items-center gap-3 hover:opacity-85 transition-opacity"
              aria-label="Ir al sitio principal"
            >
              <img
                src="/images/logo.png"
                alt="Quiebras Ahora"
                className="h-7 w-auto object-contain brightness-0 invert"
              />
            </a>
            <span className="hidden sm:inline-block h-5 w-px bg-white/15" />
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">
                Panel de Blog
              </span>
              {storageMode === "sqlite" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Database className="w-3 h-3" />
                  SQLite · blog.db
                </span>
              )}
              {storageMode === "local" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                  <Database className="w-3 h-3" />
                  Modo navegador
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 hover:border-white/35 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver Blog Público</span>
            </a>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 hover:border-white/35 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              title="Importar respaldo JSON"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Importar</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 hover:border-white/35 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              title="Exportar respaldo JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Respaldar</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-dark text-white px-5 py-2 text-xs font-semibold transition-all shadow-[0_8px_24px_rgba(204,0,0,0.35)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Artículo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary mb-2">
              Gestión Editorial · SQLite
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Administrador de Artículos del Blog
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Crea, edita, previsualiza y administra las publicaciones legales almacenadas en SQLite.
            </p>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Artículos
              </p>
              <p className="text-2xl font-bold text-foreground tabular-nums">
                {posts.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-secondary text-foreground flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Categorías
              </p>
              <p className="text-2xl font-bold text-foreground tabular-nums">
                {categories.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-secondary text-foreground flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Autores
              </p>
              <p className="text-2xl font-bold text-foreground tabular-nums">
                {uniqueAuthorsCount}
              </p>
            </div>
          </div>

          <div className="bg-white border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-secondary text-foreground flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Última Fecha
              </p>
              <p className="text-base font-bold text-foreground truncate">
                {posts[0]?.date || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-white border border-border rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por título, slug, autor o extracto..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-surface-light border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("Todas")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === "Todas"
                    ? "bg-surface-dark text-white"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                Todas ({posts.length})
              </button>
              {categories.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-primary text-white"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat} ({count})
                </button>
              ))}
            </div>
          </div>

          {/* Articles List (Editorial Text-First) */}
          {filteredPosts.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-border rounded-xl bg-surface-light/60">
              <FileText className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
              <h3 className="text-base font-bold text-foreground mb-1">
                No se encontraron artículos
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                Ajusta los filtros de búsqueda o crea un nuevo artículo para el blog.
              </p>
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-dark text-white px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Crear Artículo
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
              {filteredPosts.map((post, idx) => (
                <div
                  key={post.slug}
                  className="p-5 bg-white hover:bg-surface-light/70 transition-colors flex flex-col lg:flex-row lg:items-center gap-4 border-l-4 border-l-transparent hover:border-l-primary"
                >
                  {/* Thumbnail or Editorial Index Badge */}
                  {post.image ? (
                    <div className="w-full lg:w-32 h-36 lg:h-20 rounded-lg overflow-hidden bg-secondary border border-border shrink-0">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="hidden lg:flex w-10 h-10 rounded-lg bg-surface-light border border-border items-center justify-center text-xs font-bold text-muted-foreground tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                  )}

                  {/* Content Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center rounded-full bg-primary-light text-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                        {post.category}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {post.date}
                      </span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs font-medium text-foreground/80">
                        {post.author}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-foreground leading-snug">
                      {post.title}
                    </h2>

                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {post.excerpt}
                    </p>

                    <p className="text-[11px] font-mono text-muted-foreground/80 mt-2">
                      /blog/{post.slug}
                    </p>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 lg:shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-border">
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
                      title="Ver artículo publicado"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Ver</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(post)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white hover:border-primary hover:text-primary text-xs font-semibold text-foreground transition-colors cursor-pointer"
                      title="Editar artículo"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(post)}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-border bg-white hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      title="Duplicar artículo"
                      aria-label={`Duplicar ${post.title}`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPostToDelete(post)}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-border bg-white hover:border-destructive/40 hover:bg-destructive/5 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                      title="Eliminar artículo"
                      aria-label={`Eliminar ${post.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-editor-title"
        >
          <div
            data-lenis-prevent
            className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-surface-dark text-white flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  {editingOriginalSlug ? "Editar Publicación" : "Nueva Publicación"}
                </p>
                <h2
                  id="blog-editor-title"
                  className="text-lg font-bold tracking-tight text-white"
                >
                  {editingOriginalSlug
                    ? formData.title || "Editando artículo"
                    : "Crear nuevo artículo del blog"}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full bg-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => setEditorTab("edit")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      editorTab === "edit"
                        ? "bg-white text-surface-dark"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab("preview")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      editorTab === "preview"
                        ? "bg-white text-surface-dark"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Vista Previa
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Cerrar editor"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form
              id="blog-editor-form"
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {formError && (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/25 text-destructive text-sm font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {editorTab === "edit" ? (
                <>
                  {/* Title, Slug, Category, Author, Date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Título del Artículo *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="Ej. Cómo proteger su hogar bajo el Capítulo 13 en Puerto Rico"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                          Slug (URL) *
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setSlugManuallyEdited(false);
                            setFormData((prev) => ({
                              ...prev,
                              slug: slugify(prev.title),
                            }));
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Generar del título
                        </button>
                      </div>
                      <div className="flex items-center border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/25 focus-within:border-primary">
                        <span className="px-3 py-2.5 text-xs font-mono bg-secondary text-muted-foreground border-r border-border">
                          /blog/
                        </span>
                        <input
                          type="text"
                          required
                          value={formData.slug}
                          onChange={(e) => handleSlugChange(e.target.value)}
                          placeholder="mi-articulo-legal"
                          className="w-full px-3 py-2.5 text-sm font-mono focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Categoría *
                      </label>
                      <input
                        type="text"
                        required
                        list="blog-categories-list"
                        value={formData.category}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }))
                        }
                        placeholder="Ej. Capítulo 13"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                      <datalist id="blog-categories-list">
                        {allCategorySuggestions.map((cat) => (
                          <option key={cat} value={cat} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Autor *
                      </label>
                      <input
                        type="text"
                        required
                        list="blog-authors-list"
                        value={formData.author}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            author: e.target.value,
                          }))
                        }
                        placeholder="Lcdo. Ángel Egozcue"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                      <datalist id="blog-authors-list">
                        {allAuthorSuggestions.map((author) => (
                          <option key={author} value={author} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                          Fecha de Publicación *
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              date: formatTodayEs(),
                            }))
                          }
                          className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Usar hoy
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={formData.date}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            date: e.target.value,
                          }))
                        }
                        placeholder="10 Feb 2024"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>
                  </div>

                  {/* Image Upload Dropzone (public/uploads/blog/) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                        Imagen de Portada (opcional)
                      </label>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        public/uploads/blog/
                      </span>
                    </div>

                    <input
                      ref={imageUploadInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />

                    {formData.image ? (
                      <div className="border border-border rounded-xl p-3 bg-surface-light flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-full sm:w-44 h-28 rounded-lg overflow-hidden border border-border bg-white shrink-0">
                          <img
                            src={formData.image}
                            alt="Portada del artículo"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <p className="text-xs font-semibold text-foreground">
                            Imagen lista para publicar
                          </p>
                          <p className="text-[11px] font-mono text-muted-foreground break-all">
                            {formData.image.startsWith("data:")
                              ? "Imagen cargada localmente"
                              : formData.image}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={isUploadingImage}
                              onClick={() => imageUploadInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-secondary text-xs font-semibold text-foreground transition-colors cursor-pointer"
                            >
                              {isUploadingImage ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              Cambiar imagen
                            </button>
                            <button
                              type="button"
                              disabled={isUploadingImage}
                              onClick={() =>
                                setFormData((prev) => ({ ...prev, image: "" }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-white hover:border-destructive/40 hover:text-destructive text-xs font-semibold text-muted-foreground transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Quitar
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingImage(true);
                        }}
                        onDragLeave={() => setIsDraggingImage(false)}
                        onDrop={handleImageDrop}
                        onClick={() =>
                          !isUploadingImage && imageUploadInputRef.current?.click()
                        }
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                          isDraggingImage
                            ? "border-primary bg-primary-light/50"
                            : "border-border bg-surface-light/70 hover:border-primary/50 hover:bg-surface-light"
                        }`}
                      >
                        {isUploadingImage ? (
                          <div className="flex flex-col items-center gap-2 py-2">
                            <Loader2 className="w-6 h-6 text-primary animate-spin" />
                            <p className="text-xs font-semibold text-foreground">
                              Subiendo imagen a public/uploads/blog/...
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-white border border-border flex items-center justify-center text-primary">
                              <ImagePlus className="w-5 h-5" />
                            </div>
                            <p className="text-sm font-semibold text-foreground">
                              Haz clic para subir o arrastra una imagen aquí
                            </p>
                            <p className="text-xs text-muted-foreground">
                              JPG, PNG, WebP, AVIF o GIF (máx. 5 MB) · Se guardará en{" "}
                              <code className="font-mono">/uploads/blog/</code>
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Excerpt */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                        Extracto / Resumen *
                      </label>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formData.excerpt.length} caracteres
                      </span>
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={formData.excerpt}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          excerpt: e.target.value,
                        }))
                      }
                      placeholder="Resumen breve que aparece en las tarjetas del blog..."
                      className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-y"
                    />
                  </div>

                  {/* HTML Content Editor */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                        Contenido del Artículo (HTML) *
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet("<p>", "</p>", "Nuevo párrafo...")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                          title="Insertar párrafo"
                        >
                          <Pilcrow className="w-3.5 h-3.5" />
                          Párrafo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet("<h3>", "</h3>", "Subtítulo")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                          title="Insertar subtítulo H3"
                        >
                          <Heading3 className="w-3.5 h-3.5" />
                          Subtítulo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet(
                              "<ul>\n  <li>",
                              "</li>\n  <li>Segundo punto</li>\n</ul>",
                              "Primer punto"
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                          title="Insertar lista"
                        >
                          <List className="w-3.5 h-3.5" />
                          Lista
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet(
                              "<strong>",
                              "</strong>",
                              "texto destacado"
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                          title="Negrita"
                        >
                          <Bold className="w-3.5 h-3.5" />
                          Negrita
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet(
                              "<blockquote>",
                              "</blockquote>",
                              "Cita o nota importante..."
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                          title="Insertar cita"
                        >
                          <Quote className="w-3.5 h-3.5" />
                          Cita
                        </button>
                      </div>
                    </div>
                    <textarea
                      ref={contentTextareaRef}
                      required
                      rows={12}
                      value={formData.content}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-3 text-sm font-mono leading-relaxed border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-y"
                    />
                  </div>
                </>
              ) : (
                /* Live Article Preview (Text-only editorial) */
                <article className="max-w-3xl mx-auto py-4 space-y-6">
                  <div className="inline-block px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-primary uppercase bg-primary-light rounded-full">
                    {formData.category || "Categoría"}
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                    {formData.title || "Título del artículo"}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pb-5 border-b border-border">
                    <span className="font-semibold text-foreground">
                      {formData.author || "Autor"}
                    </span>
                    <span>·</span>
                    <span>{formData.date || "Fecha"}</span>
                    <span>·</span>
                    <span className="font-mono">
                      /blog/{formData.slug || "slug"}
                    </span>
                  </div>

                  {formData.image && (
                    <div className="h-64 sm:h-80 rounded-xl overflow-hidden border border-border">
                      <img
                        src={formData.image}
                        alt={formData.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {formData.excerpt && (
                    <p className="text-base font-medium text-foreground/80 leading-relaxed border-l-4 border-primary pl-4">
                      {formData.excerpt}
                    </p>
                  )}

                  <div
                    className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_strong]:text-foreground [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic"
                    dangerouslySetInnerHTML={{ __html: formData.content }}
                  />
                </article>
              )}
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-surface-light border-t border-border flex items-center justify-between gap-3 shrink-0">
              <p className="text-xs text-muted-foreground hidden sm:block">
                {storageMode === "sqlite"
                  ? "Los cambios se guardarán directamente en SQLite (src/data/blog.db)."
                  : "Los cambios se guardan en el navegador. Usa Respaldar para exportar JSON."}
              </p>
              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-border bg-white hover:bg-secondary text-xs font-semibold text-foreground transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="blog-editor-form"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isSaving
                    ? "Guardando..."
                    : editingOriginalSlug
                      ? "Guardar Cambios"
                      : "Publicar Artículo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {postToDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-border p-6 space-y-4">
            <div className="w-11 h-11 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">
                ¿Eliminar este artículo?
              </h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Estás a punto de eliminar{" "}
                <strong className="text-foreground">
                  "{postToDelete.title}"
                </strong>{" "}
                de la base de datos SQLite.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPostToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-full border border-border bg-white hover:bg-secondary text-xs font-semibold text-foreground cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-full bg-destructive hover:bg-primary-dark disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {isDeleting ? "Eliminando..." : "Sí, Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium max-w-md ${
            toast.type === "success"
              ? "bg-surface-dark text-white border-white/15"
              : "bg-destructive text-white border-destructive"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-white shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-auto text-white/70 hover:text-white cursor-pointer"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
