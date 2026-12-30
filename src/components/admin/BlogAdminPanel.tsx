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
  Database,
  Heading2,
  Heading3,
  List,
  Bold,
  Quote,
  Pilcrow,
  RefreshCw,
  ImagePlus,
  Loader2,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  Sparkles,
  Table,
} from "lucide-react";
import type { BlogFaq, BlogPost, BlogSource } from "@/data/blog";

interface BlogAdminPanelProps {
  initialPosts: BlogPost[];
}

type StorageMode = "checking" | "sqlite" | "local";
type EditorTab = "content" | "seo" | "faqs" | "preview";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const STORAGE_KEY = "quiebras-ahora:blog-posts";

const DEFAULT_CATEGORIES = [
  "Fundamentos y Comparación",
  "Protección de Bienes y Crisis",
  "Proceso y Costos",
  "Elegir Abogado",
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

function countWords(text: string): number {
  const cleaned = text.trim();
  return cleaned ? cleaned.split(/\s+/).length : 0;
}

function createEmptyPost(): BlogPost {
  const today = formatTodayEs();
  return {
    slug: "",
    title: "",
    excerpt: "",
    directAnswer: "",
    content:
      "<h2>Introducción</h2>\n<p>Desarrolle aquí el contexto legal aplicable en Puerto Rico...</p>\n\n<h3>Aspectos clave</h3>\n<ul>\n  <li>Primer punto relevante.</li>\n  <li>Segundo punto relevante.</li>\n</ul>",
    date: today,
    updatedDate: today,
    author: DEFAULT_AUTHORS[0],
    authorCredentials: "Abogado de Quiebras y CPA",
    legalReviewer: "",
    legalReviewerCredentials: "",
    readingTime: 5,
    image: "",
    imageAlt: "",
    category: DEFAULT_CATEGORIES[0],
    primaryKeyword: "",
    secondaryKeywords: [],
    isPillar: false,
    pillarSlug: "",
    relatedSlugs: [],
    ctaLabel: "Coordinar consulta inicial gratis",
    ctaHref: "/home#contacto",
    sources: [],
    faqs: [],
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
  const [secondaryKeywordsText, setSecondaryKeywordsText] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>("content");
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

  const geoReadyCount = useMemo(() => {
    return posts.filter(
      (p) => Boolean(p.directAnswer) && (p.faqs?.length || 0) > 0 && (p.sources?.length || 0) > 0
    ).length;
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
        post.category.toLowerCase().includes(q) ||
        (post.primaryKeyword || "").toLowerCase().includes(q)
      );
    });
  }, [posts, searchQuery, selectedCategory]);

  // Live GEO / YMYL checklist for current editor form
  const editorialChecks = useMemo(() => {
    const directWords = countWords(formData.directAnswer || "");
    return [
      {
        label: "Respuesta directa",
        ok: directWords >= 25 && directWords <= 90,
        detail: `${directWords} palabras`,
      },
      {
        label: "Keyword principal",
        ok: Boolean(formData.primaryKeyword?.trim()),
      },
      {
        label: "FAQs visibles",
        ok: (formData.faqs?.length || 0) >= 3,
        detail: `${formData.faqs?.length || 0}`,
      },
      {
        label: "Fuentes oficiales",
        ok: (formData.sources?.length || 0) >= 1,
        detail: `${formData.sources?.length || 0}`,
      },
      {
        label: "Revisión jurídica",
        ok: Boolean(formData.legalReviewer?.trim()),
      },
    ];
  }, [formData]);

  // Open create modal
  const handleOpenCreate = () => {
    const empty = createEmptyPost();
    setEditingOriginalSlug(null);
    setFormData(empty);
    setSecondaryKeywordsText("");
    setSlugManuallyEdited(false);
    setEditorTab("content");
    setFormError(null);
    setEditorOpen(true);
  };

  // Open edit modal
  const handleOpenEdit = (post: BlogPost) => {
    setEditingOriginalSlug(post.slug);
    setFormData({
      ...createEmptyPost(),
      ...post,
      secondaryKeywords: post.secondaryKeywords || [],
      relatedSlugs: post.relatedSlugs || [],
      sources: post.sources || [],
      faqs: post.faqs || [],
    });
    setSecondaryKeywordsText((post.secondaryKeywords || []).join(", "));
    setSlugManuallyEdited(true);
    setEditorTab("content");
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

    const today = formatTodayEs();
    setEditingOriginalSlug(null);
    setFormData({
      ...createEmptyPost(),
      ...post,
      slug: candidate,
      title: `${post.title} (Copia)`,
      date: today,
      updatedDate: today,
      secondaryKeywords: [...(post.secondaryKeywords || [])],
      relatedSlugs: [...(post.relatedSlugs || [])],
      sources: (post.sources || []).map((s) => ({ ...s })),
      faqs: (post.faqs || []).map((f) => ({ ...f })),
    });
    setSecondaryKeywordsText((post.secondaryKeywords || []).join(", "));
    setSlugManuallyEdited(true);
    setEditorTab("content");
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

  // FAQ builders
  const addFaq = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...(prev.faqs || []), { question: "", answer: "" }],
    }));
  };

  const updateFaq = (index: number, field: keyof BlogFaq, value: string) => {
    setFormData((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeFaq = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).filter((_, i) => i !== index),
    }));
  };

  // Source builders
  const addSource = () => {
    setFormData((prev) => ({
      ...prev,
      sources: [...(prev.sources || []), { title: "", url: "" }],
    }));
  };

  const updateSource = (
    index: number,
    field: keyof BlogSource,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      sources: (prev.sources || []).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeSource = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      sources: (prev.sources || []).filter((_, i) => i !== index),
    }));
  };

  const toggleRelatedSlug = (slug: string) => {
    setFormData((prev) => {
      const current = prev.relatedSlugs || [];
      const exists = current.includes(slug);
      return {
        ...prev,
        relatedSlugs: exists
          ? current.filter((s) => s !== slug)
          : [...current, slug],
      };
    });
  };

  // Upload image to public/uploads/blog/
  const uploadImageFile = async (file: File) => {
    setFormError(null);

    if (!file.type.startsWith("image/")) {
      setFormError(
        "Selecciona un archivo de imagen válido (JPG, PNG, WebP, AVIF o GIF)."
      );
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

    const secondaryKeywords = secondaryKeywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const payload: BlogPost = {
      slug: slugify(formData.slug || formData.title),
      title: formData.title.trim(),
      excerpt: formData.excerpt.trim(),
      directAnswer: (formData.directAnswer || "").trim(),
      content: formData.content.trim(),
      date: formData.date.trim(),
      updatedDate: (formData.updatedDate || "").trim(),
      author: formData.author.trim(),
      authorCredentials: (formData.authorCredentials || "").trim(),
      legalReviewer: (formData.legalReviewer || "").trim(),
      legalReviewerCredentials: (formData.legalReviewerCredentials || "").trim(),
      readingTime: Number(formData.readingTime) || 4,
      image: (formData.image || "").trim(),
      imageAlt: (formData.imageAlt || "").trim(),
      category: formData.category.trim(),
      primaryKeyword: (formData.primaryKeyword || "").trim(),
      secondaryKeywords,
      isPillar: Boolean(formData.isPillar),
      pillarSlug: (formData.pillarSlug || "").trim(),
      relatedSlugs: (formData.relatedSlugs || []).filter(Boolean),
      ctaLabel: (formData.ctaLabel || "").trim(),
      ctaHref: (formData.ctaHref || "").trim(),
      sources: (formData.sources || []).filter(
        (s) => s.title.trim() && s.url.trim()
      ),
      faqs: (formData.faqs || []).filter(
        (f) => f.question.trim() && f.answer.trim()
      ),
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
                Panel Editorial SEO + GEO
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
              <span className="hidden sm:inline">Ver Blog</span>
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
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary mb-2">
            Estrategia Editorial YMYL · SQLite
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Administrador de Artículos SEO + GEO
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Gestiona artículos, respuestas directas, FAQs estructuradas, fuentes jurídicas oficiales y revisión legal en SQLite.
          </p>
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
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Optimizados GEO
              </p>
              <p className="text-2xl font-bold text-foreground tabular-nums">
                {geoReadyCount}/{posts.length}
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
                placeholder="Buscar por título, keyword, slug o autor..."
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

          {/* Articles List */}
          {filteredPosts.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-border rounded-xl bg-surface-light/60">
              <FileText className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
              <h3 className="text-base font-bold text-foreground mb-1">
                No se encontraron artículos
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                Ajusta los filtros o crea un nuevo artículo para el blog.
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
                  {post.image ? (
                    <div className="w-full lg:w-32 h-36 lg:h-20 rounded-lg overflow-hidden bg-secondary border border-border shrink-0">
                      <img
                        src={post.image}
                        alt={post.imageAlt || post.title}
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
                      {post.isPillar && (
                        <span className="inline-flex items-center rounded-full bg-surface-dark text-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                          Pilar
                        </span>
                      )}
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

                    {/* SEO / GEO / YMYL Status Chips */}
                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                      <span className="text-[11px] font-mono text-muted-foreground/80">
                        /blog/{post.slug}
                      </span>
                      <span className="text-xs text-border">|</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <HelpCircle className="w-3 h-3" />
                        {post.faqs?.length || 0} FAQs
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <BookOpen className="w-3 h-3" />
                        {post.sources?.length || 0} fuentes
                      </span>
                      {post.legalReviewer ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-semibold">
                          <ShieldCheck className="w-3 h-3" />
                          Revisado: {post.legalReviewer}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 text-[10px] font-semibold">
                          Revisión jurídica pendiente
                        </span>
                      )}
                    </div>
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
            className="bg-white w-full max-w-5xl max-h-[92vh] rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-surface-dark text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  {editingOriginalSlug ? "Editar Publicación" : "Nueva Publicación"}
                </p>
                <h2
                  id="blog-editor-title"
                  className="text-base sm:text-lg font-bold tracking-tight text-white truncate"
                >
                  {editingOriginalSlug
                    ? formData.title || "Editando artículo"
                    : "Crear artículo SEO + GEO"}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex flex-wrap rounded-full bg-white/10 p-1 gap-0.5">
                  {(
                    [
                      ["content", "Contenido", Code2],
                      ["seo", "SEO / E-E-A-T", ShieldCheck],
                      ["faqs", "FAQs y Fuentes", HelpCircle],
                      ["preview", "Vista Previa", Eye],
                    ] as const
                  ).map(([tabId, label, Icon]) => (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => setEditorTab(tabId)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        editorTab === tabId
                          ? "bg-white text-surface-dark"
                          : "text-white/75 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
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

            {/* Live YMYL / GEO Checklist Bar */}
            <div className="px-6 py-2.5 bg-surface-light border-b border-border flex flex-wrap items-center gap-2 text-[11px] shrink-0">
              <span className="font-bold uppercase tracking-wider text-muted-foreground mr-1">
                Checklist GEO:
              </span>
              {editorialChecks.map((check) => (
                <span
                  key={check.label}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                    check.ok
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-white text-muted-foreground border border-border"
                  }`}
                >
                  {check.ok ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <AlertCircle className="w-3 h-3 opacity-60" />
                  )}
                  {check.label}
                  {check.detail ? ` (${check.detail})` : ""}
                </span>
              ))}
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

              {/* TAB 1: CONTENT */}
              {editorTab === "content" && (
                <>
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
                        placeholder="Ej. Capítulo 7 vs. Capítulo 13: diferencias y cuál podría convenirte en Puerto Rico"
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
                          placeholder="capitulo-7-vs-capitulo-13-puerto-rico"
                          className="w-full px-3 py-2.5 text-sm font-mono focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Categoría / Cluster *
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
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                      <datalist id="blog-categories-list">
                        {allCategorySuggestions.map((cat) => (
                          <option key={cat} value={cat} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Image Upload Dropzone (public/uploads/blog/) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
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
                            alt={formData.imageAlt || "Portada"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-2 w-full">
                          <p className="text-[11px] font-mono text-muted-foreground break-all">
                            {formData.image.startsWith("data:")
                              ? "Imagen cargada localmente"
                              : formData.image}
                          </p>
                          <input
                            type="text"
                            value={formData.imageAlt}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                imageAlt: e.target.value,
                              }))
                            }
                            placeholder="Texto ALT descriptivo para SEO y accesibilidad..."
                            className="w-full px-3 py-1.5 text-xs bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                          />
                          <div className="flex flex-wrap items-center gap-2">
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
                              Cambiar
                            </button>
                            <button
                              type="button"
                              disabled={isUploadingImage}
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  image: "",
                                  imageAlt: "",
                                }))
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
                        className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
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
                          <div className="flex flex-col items-center gap-1.5">
                            <div className="w-9 h-9 rounded-full bg-white border border-border flex items-center justify-center text-primary">
                              <ImagePlus className="w-4 h-4" />
                            </div>
                            <p className="text-xs font-semibold text-foreground">
                              Haz clic o arrastra una imagen (JPG, PNG, WebP · máx. 5 MB)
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
                        Extracto / Meta Descripción *
                      </label>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formData.excerpt.length} caracteres (ideal: 130–160)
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
                      placeholder="Resumen breve para tarjetas y meta description de Google..."
                      className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-y"
                    />
                  </div>

                  {/* Direct Answer (GEO 45-60 words) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-primary">
                        Respuesta Directa Inicial (GEO · 45–60 palabras)
                      </label>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {countWords(formData.directAnswer || "")} palabras
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.directAnswer}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          directAnswer: e.target.value,
                        }))
                      }
                      placeholder="Responde de forma directa, clara y rigurosa la pregunta principal del artículo en 45 a 60 palabras..."
                      className="w-full px-3.5 py-2.5 text-sm border border-primary/25 bg-primary-light/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-y"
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
                            insertHtmlSnippet("<h2>", "</h2>", "Sección H2")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                        >
                          <Heading2 className="w-3.5 h-3.5" />
                          H2
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet("<h3>", "</h3>", "Subtítulo H3")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                        >
                          <Heading3 className="w-3.5 h-3.5" />
                          H3
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet("<p>", "</p>", "Nuevo párrafo...")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                        >
                          <Pilcrow className="w-3.5 h-3.5" />
                          Párrafo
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
                        >
                          <List className="w-3.5 h-3.5" />
                          Lista
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertHtmlSnippet(
                              "<table>\n  <thead>\n    <tr><th>Criterio</th><th>Opción A</th><th>Opción B</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>",
                              "</td><td>Detalle A</td><td>Detalle B</td></tr>\n  </tbody>\n</table>",
                              "Ejemplo"
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                        >
                          <Table className="w-3.5 h-3.5" />
                          Tabla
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
                              "Ejemplo hipotético: ..."
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-light hover:bg-secondary text-xs font-medium cursor-pointer"
                        >
                          <Quote className="w-3.5 h-3.5" />
                          Cita
                        </button>
                      </div>
                    </div>
                    <textarea
                      ref={contentTextareaRef}
                      required
                      rows={11}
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
              )}

              {/* TAB 2: SEO & E-E-A-T */}
              {editorTab === "seo" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Keyword Principal
                      </label>
                      <input
                        type="text"
                        value={formData.primaryKeyword}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            primaryKeyword: e.target.value,
                          }))
                        }
                        placeholder="Ej. capítulo 7 vs capítulo 13 Puerto Rico"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Keywords Secundarias (separadas por coma)
                      </label>
                      <input
                        type="text"
                        value={secondaryKeywordsText}
                        onChange={(e) => setSecondaryKeywordsText(e.target.value)}
                        placeholder="Chapter 7 o Chapter 13, liquidar deudas Puerto Rico"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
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
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                      <datalist id="blog-authors-list">
                        {allAuthorSuggestions.map((author) => (
                          <option key={author} value={author} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Credenciales del Autor
                      </label>
                      <input
                        type="text"
                        value={formData.authorCredentials}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            authorCredentials: e.target.value,
                          }))
                        }
                        placeholder="Abogado de Quiebras y CPA"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Abogado Revisor Jurídico (solo si fue revisado)
                      </label>
                      <input
                        type="text"
                        list="blog-authors-list"
                        value={formData.legalReviewer}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            legalReviewer: e.target.value,
                          }))
                        }
                        placeholder="Dejar vacío hasta completar revisión real"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Credenciales del Revisor
                      </label>
                      <input
                        type="text"
                        value={formData.legalReviewerCredentials}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            legalReviewerCredentials: e.target.value,
                          }))
                        }
                        placeholder="Admitido ante el Tribunal de Quiebras de PR"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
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
                        placeholder="30 Dic 2026"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80">
                          Última Revisión / Actualización
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              updatedDate: formatTodayEs(),
                            }))
                          }
                          className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Hoy
                        </button>
                      </div>
                      <input
                        type="text"
                        value={formData.updatedDate}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            updatedDate: e.target.value,
                          }))
                        }
                        placeholder="30 Dic 2026"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Texto del Botón CTA
                      </label>
                      <input
                        type="text"
                        value={formData.ctaLabel}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            ctaLabel: e.target.value,
                          }))
                        }
                        placeholder="Coordinar consulta inicial gratis"
                        className="w-full px-3.5 py-2.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Destino del CTA
                      </label>
                      <input
                        type="text"
                        value={formData.ctaHref}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            ctaHref: e.target.value,
                          }))
                        }
                        placeholder="/home#contacto"
                        className="w-full px-3.5 py-2.5 text-sm font-mono border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      />
                    </div>
                  </div>

                  {/* Pillar & Internal Linking */}
                  <div className="p-4 rounded-xl border border-border bg-surface-light space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                          Arquitectura Pillar + Enlazado Interno
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Conecta este artículo con su guía pilar y artículos relacionados.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isPillar}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              isPillar: e.target.checked,
                            }))
                          }
                          className="accent-primary w-4 h-4"
                        />
                        Es Página Pilar
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-1.5">
                        Página Pilar asociada (opcional)
                      </label>
                      <select
                        value={formData.pillarSlug}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            pillarSlug: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                      >
                        <option value="">Ninguna</option>
                        {posts
                          .filter((p) => p.slug !== editingOriginalSlug)
                          .map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.title}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-foreground/80 mb-2">
                        Artículos Relacionados
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {posts
                          .filter((p) => p.slug !== editingOriginalSlug)
                          .map((p) => {
                            const selected = (formData.relatedSlugs || []).includes(
                              p.slug
                            );
                            return (
                              <button
                                key={p.slug}
                                type="button"
                                onClick={() => toggleRelatedSlug(p.slug)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-primary text-white border-primary"
                                    : "bg-white text-foreground border-border hover:border-primary/40"
                                }`}
                              >
                                {p.title}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: FAQS & SOURCES */}
              {editorTab === "faqs" && (
                <div className="space-y-8">
                  {/* FAQs */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                          Preguntas Frecuentes (Visibles + Schema FAQPage)
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Recomendado: 4 preguntas naturales por artículo.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addFaq}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-dark text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Añadir FAQ
                      </button>
                    </div>

                    {(formData.faqs || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground italic p-4 border border-dashed border-border rounded-xl">
                        Aún no hay preguntas frecuentes en este artículo.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {(formData.faqs || []).map((faq, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl border border-border bg-surface-light space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                                Pregunta #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFaq(idx)}
                                className="text-xs text-muted-foreground hover:text-destructive cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                            <input
                              type="text"
                              value={faq.question}
                              onChange={(e) =>
                                updateFaq(idx, "question", e.target.value)
                              }
                              placeholder="¿Pregunta frecuente en lenguaje natural?"
                              className="w-full px-3 py-2 text-sm bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25"
                            />
                            <textarea
                              rows={2}
                              value={faq.answer}
                              onChange={(e) =>
                                updateFaq(idx, "answer", e.target.value)
                              }
                              placeholder="Respuesta clara, rigurosa y sin promesas absolutas..."
                              className="w-full px-3 py-2 text-sm bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 resize-y"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sources */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                          Fuentes Jurídicas y Oficiales (E-E-A-T)
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Leyes, secciones del 11 U.S.C., Tribunal de Quiebras de PR, U.S. Trustee.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addSource}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-dark text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Añadir Fuente
                      </button>
                    </div>

                    {(formData.sources || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground italic p-4 border border-dashed border-border rounded-xl">
                        Aún no se han añadido fuentes oficiales.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {(formData.sources || []).map((source, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl border border-border bg-surface-light grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                          >
                            <input
                              type="text"
                              value={source.title}
                              onChange={(e) =>
                                updateSource(idx, "title", e.target.value)
                              }
                              placeholder="Ej. 11 U.S.C. § 362 — Automatic Stay"
                              className="md:col-span-5 px-3 py-2 text-sm bg-white border border-border rounded-lg"
                            />
                            <input
                              type="url"
                              value={source.url}
                              onChange={(e) =>
                                updateSource(idx, "url", e.target.value)
                              }
                              placeholder="https://www.law.cornell.edu/uscode/text/11/362"
                              className="md:col-span-6 px-3 py-2 text-sm font-mono bg-white border border-border rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => removeSource(idx)}
                              className="md:col-span-1 text-xs font-semibold text-muted-foreground hover:text-destructive cursor-pointer text-right"
                            >
                              Quitar
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: LIVE PREVIEW */}
              {editorTab === "preview" && (
                <article className="max-w-3xl mx-auto py-4 space-y-6">
                  <div className="inline-block px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-primary uppercase bg-primary-light rounded-full">
                    {formData.category || "Categoría"}
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                    {formData.title || "Título del artículo"}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pb-5 border-b border-border">
                    <span className="font-semibold text-foreground">
                      {formData.author || "Autor"}
                    </span>
                    {formData.legalReviewer && (
                      <>
                        <span>·</span>
                        <span className="text-emerald-700 font-semibold">
                          Revisado por {formData.legalReviewer}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span>{formData.date || "Fecha"}</span>
                  </div>

                  {formData.image && (
                    <div className="h-64 sm:h-80 rounded-xl overflow-hidden border border-border">
                      <img
                        src={formData.image}
                        alt={formData.imageAlt || formData.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {formData.directAnswer && (
                    <div className="p-5 bg-surface-light border border-border border-l-4 border-l-primary rounded-r-xl">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1.5">
                        Respuesta Directa
                      </p>
                      <p className="text-sm text-foreground/90 leading-relaxed font-medium">
                        {formData.directAnswer}
                      </p>
                    </div>
                  )}

                  <div
                    className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-foreground [&_h3]:mt-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_strong]:text-foreground [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_th]:bg-surface-dark [&_th]:text-white [&_th]:p-2 [&_th]:text-left [&_td]:border-b [&_td]:border-border [&_td]:p-2"
                    dangerouslySetInnerHTML={{ __html: formData.content }}
                  />

                  {(formData.faqs || []).length > 0 && (
                    <div className="pt-4 border-t border-border space-y-3">
                      <h3 className="text-lg font-bold text-foreground">
                        Preguntas Frecuentes
                      </h3>
                      {(formData.faqs || []).map((faq, i) => (
                        <div key={i} className="p-4 rounded-xl bg-surface-light border border-border">
                          <p className="text-sm font-bold text-foreground mb-1">
                            {faq.question}
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              )}
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-surface-light border-t border-border flex items-center justify-between gap-3 shrink-0">
              <p className="text-xs text-muted-foreground hidden sm:block">
                {storageMode === "sqlite"
                  ? "Guardado directo en SQLite (src/data/blog.db)."
                  : "Guardado local en navegador."}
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
