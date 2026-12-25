import { getCollection } from 'astro:content';
import { interviewMinutes } from './interview';
import type { Interview } from '../data/interviews/types';
import { ui } from '../data/content';
import { CATEGORY_IDS, CATEGORY_LABELS, CATEGORY_LABELS_VI, type CategoryId } from '../data/categories';

export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft || import.meta.env.DEV);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const INTERVIEW = /<Interview slug="([^"]+)"/;
const interviews = import.meta.glob<Interview>('../data/interviews/*.json', { eager: true, import: 'default' });

/** Minutes for a post: the planned length of an interview round, else the reading time of its text. */
export function readingTime(body = '') {
  const slug = body.match(INTERVIEW)?.[1];
  if (slug) return interviewMinutes(interviews[`../data/interviews/${slug}.json`]);
  const singleLang = body.replace(/<Vi\b[^>]*>[\s\S]*?<\/Vi>/g, '');
  const words = singleLang.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

/** The words after that number: an interview round is practised, not read. */
export function minutesLabel(body = '') {
  return INTERVIEW.test(body) ? ui.minRound : ui.minRead;
}

export function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function formatDateVi(d: Date) {
  return d.toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' });
}

export const categoryUrl = (id: CategoryId) => `/blog/category/${id}/`;

/** Categories that have at least one published post, in the order defined in categories.ts. */
export function usedCategories(posts: { data: { category: CategoryId } }[]) {
  const used = new Set(posts.map((p) => p.data.category));
  return CATEGORY_IDS.filter((id) => used.has(id)).map((id) => ({
    id,
    label: CATEGORY_LABELS[id],
    labelVi: CATEGORY_LABELS_VI[id],
  }));
}
