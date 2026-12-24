import { getCollection } from 'astro:content';

const newest = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

export const getGames = async () => (await getCollection('games')).sort(newest);
export const getNotes = async () =>
  (await getCollection('notes', ({ data }) => data.publish)).sort(newest);
export const day = (d: Date) => d.toISOString().slice(0, 10);

// 站內路徑加上 base；完整網址原樣返回
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const link = (path: string) => (path.startsWith('/') ? base + path : path);
