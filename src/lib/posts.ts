import { getCollection } from 'astro:content';

/** 공개 블로그 글, 최신순 (date 기준) */
export async function getBlogPosts() {
	return (await getCollection('blog', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
	);
}

/** 공개 TIL, 최신순 (created 기준) */
export async function getTilPosts() {
	return (await getCollection('til', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.created.valueOf() - a.data.created.valueOf(),
	);
}
