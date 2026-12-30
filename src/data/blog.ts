import { getAllPosts, getPostBySlug } from "../lib/blog-db.mjs";

export interface BlogPost {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  author: string;
  image: string;
  category: string;
}

export function getBlogPosts(): BlogPost[] {
  return getAllPosts();
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  return getPostBySlug(slug);
}

export const blogPosts: BlogPost[] = getAllPosts();
