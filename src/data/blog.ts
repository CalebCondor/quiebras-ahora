import {
  getAllPosts,
  getPostBySlug,
  type BlogFaq,
  type BlogPostRecord,
  type BlogSource,
} from "../lib/blog-db.mjs";

export type { BlogFaq, BlogSource };
export type BlogPost = BlogPostRecord;

export function getBlogPosts(): BlogPost[] {
  return getAllPosts();
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  return getPostBySlug(slug);
}

export const blogPosts: BlogPost[] = getAllPosts();
