export interface BlogSource {
  title: string;
  url: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPostRecord {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  directAnswer: string;
  content: string;
  date: string;
  updatedDate: string;
  author: string;
  authorCredentials: string;
  legalReviewer: string;
  legalReviewerCredentials: string;
  readingTime: number;
  image: string;
  imageAlt: string;
  category: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  isPillar: boolean;
  pillarSlug: string;
  relatedSlugs: string[];
  ctaLabel: string;
  ctaHref: string;
  sources: BlogSource[];
  faqs: BlogFaq[];
}

export const BLOG_DB_PATH: string;
export function slugify(value: string): string;
export function getAllPosts(): BlogPostRecord[];
export function getPostBySlug(slug: string): BlogPostRecord | null;
export function createPost(input: Partial<BlogPostRecord>): {
  post: BlogPostRecord;
  posts: BlogPostRecord[];
};
export function updatePost(
  originalSlug: string,
  input: Partial<BlogPostRecord>
): {
  post: BlogPostRecord;
  posts: BlogPostRecord[];
};
export function deletePost(slug: string): {
  deleted: string;
  posts: BlogPostRecord[];
};
export function replaceAllPosts(
  items: Array<Partial<BlogPostRecord>>
): BlogPostRecord[];
