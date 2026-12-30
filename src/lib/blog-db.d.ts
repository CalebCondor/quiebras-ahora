export interface BlogPostRecord {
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

export const BLOG_DB_PATH: string;
export function slugify(value: string): string;
export function getAllPosts(): BlogPostRecord[];
export function getPostBySlug(slug: string): BlogPostRecord | null;
export function createPost(input: BlogPostRecord): {
  post: BlogPostRecord;
  posts: BlogPostRecord[];
};
export function updatePost(
  originalSlug: string,
  input: BlogPostRecord
): {
  post: BlogPostRecord;
  posts: BlogPostRecord[];
};
export function deletePost(slug: string): {
  deleted: string;
  posts: BlogPostRecord[];
};
export function replaceAllPosts(items: BlogPostRecord[]): BlogPostRecord[];
