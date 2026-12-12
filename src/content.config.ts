import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// frontmatter의 slug(예: blog/my-post, til/2026-01-19)가 URL을 결정한다.
// 컬렉션 경로가 라우트에 이미 붙으므로 id에서는 앞의 'blog/'·'til/'을 뗀다.
// slug가 없으면 파일명(확장자 제외)을 쓴다.
function idFromSlug(prefix: string) {
	return ({ entry, data }: { entry: string; data: Record<string, unknown> }) => {
		const slug = typeof data.slug === 'string' ? data.slug : '';
		if (slug) return slug.replace(new RegExp(`^${prefix}/`), '');
		return entry.replace(/\.(md|mdx)$/, '').replace(/\/index$/, '');
	};
}

const blog = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog', generateId: idFromSlug('blog') }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(), // 목록 정렬·표시 기준
		excerpt: z.string().optional(), // 목록에 보일 발췌문 (없으면 description)
		tags: z.array(z.string()).default([]),
		created: z.coerce.date().optional(),
		updated: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		featured: z.boolean().default(false),
		slug: z.string().optional(),
	}),
});

// TIL: 2026-11 작성 중단. URL 유지를 위한 아카이브
const til = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/til', generateId: idFromSlug('til') }),
	schema: z.object({
		title: z.string(),
		description: z.string().default(''),
		tags: z.array(z.string()).default([]),
		created: z.coerce.date(),
		updated: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		slug: z.string().optional(),
	}),
});

export const collections = { blog, til };
