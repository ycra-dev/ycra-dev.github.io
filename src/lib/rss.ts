import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, BLOG } from '@consts';
import { getBlogPosts } from '@lib/posts';

/** 블로그 RSS (기존 /blog/rss.xml, /rss.xml 두 경로 모두 같은 피드) */
export async function blogFeed(context: APIContext) {
	const posts = await getBlogPosts();
	return rss({
		title: SITE.TITLE,
		description: BLOG.DESCRIPTION,
		site: context.site ?? SITE.URL,
		customData: '<language>ko</language>',
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.excerpt ?? post.data.description,
			pubDate: post.data.date,
			categories: post.data.tags,
			link: `/blog/${post.id}/`,
		})),
	});
}
