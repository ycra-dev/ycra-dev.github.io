// @ts-check
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import remarkPlantuml from './plugins/remark-plantuml.mjs';
import starlightBlog from 'starlight-blog';

/** content 파일에서 slug → updated 날짜 맵 생성 (sitemap lastmod용) */
function buildLastmodMap(contentDir) {
	/** @type {Map<string, Date>} */
	const map = new Map();
	function walk(/** @type {string} */ dir) {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const fullPath = join(dir, entry.name);
			if (entry.isDirectory()) { walk(fullPath); continue; }
			if (!entry.name.endsWith('.md') && !entry.name.endsWith('.mdx')) continue;
			const content = readFileSync(fullPath, 'utf-8');
			const slugMatch = content.match(/^slug:\s*['"]?([^'"\n]+)['"]?\s*$/m);
			const updatedMatch = content.match(/^updated:\s*['"]?([^'"\n]+)['"]?\s*$/m);
			if (slugMatch && updatedMatch) {
				const slug = slugMatch[1].trim();
				const updated = new Date(updatedMatch[1].trim());
				if (!isNaN(updated.getTime())) map.set(slug, updated);
			}
		}
	}
	walk(contentDir);
	return map;
}

const lastmodMap = buildLastmodMap('./src/content/docs');

// https://astro.build/config
export default defineConfig({
	site: 'https://ycra-dev.github.io',
	markdown: {
		// NOTE: Astro 6.4에서 최상위 remarkPlugins는 deprecated(8.0 제거 예정)이나,
		// 동일 deprecation 경고를 starlight-blog가 내부적으로 유발하므로 우리만 processor로
		// 옮겨도 경고가 사라지지 않는다. starlight-blog가 신 API로 전환할 때 함께 이전한다.
		remarkPlugins: [remarkPlantuml],
	},
	vite: {
		cacheDir: '/tmp/.vite',
		optimizeDeps: { noDiscovery: true, include: [] },
	},
	integrations: [
		starlight({
			title: 'ycra.dev',
			description: 'Platform & AI Engineer — Kubernetes · 데이터 플랫폼 · LLM 시스템을 만들며 정리하는 기록',
			// Shiki에 없는 코드펜스 언어 ID를 가까운 문법으로 매핑 (하이라이팅 폴백·빌드 경고 방지)
			expressiveCode: {
				shiki: {
					langAlias: {
						assembly: 'asm',
						jinja2: 'jinja',
						mixal: 'asm', // Knuth MIX 어셈블리 — 전용 문법 없어 asm으로 근사
					},
				},
			},
			head: [
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://ycra-dev.github.io/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'manifest', href: '/manifest.webmanifest' } },
			],
			defaultLocale: 'root',
			locales: {
				root: { label: '한국어', lang: 'ko' },
			},
			customCss: [
				'./node_modules/katex/dist/katex.min.css',
				'./src/styles/custom.css',
				// navigation: 'none' 일 때 플러그인이 자동 주입하지 않으므로 직접 추가
				'starlight-blog/styles',
			],
			plugins: [
				starlightBlog({
					title: 'Blog',
					// 커스텀 Header가 이미 Blog 링크를 가지고 있어 헤더 주입은 끔
					navigation: 'none',
					// 단독 운영 블로그라 저자 표기는 사용하지 않음 (authors 미설정 → 저자 줄·작성자 페이지 없음)
					metrics: { readingTime: true },
					postCount: 10,
					recentPostCount: 10,
				}),
			],
			components: {
				Header: './src/components/Header.astro',
				Sidebar: './src/components/Sidebar.astro',
				PageTitle: './src/components/PageTitle.astro',
				// MarkdownContent는 starlight-blog가 직접 override(블로그 본문 렌더)하도록 양보.
				// 우리가 덧붙이던 JSON-LD/Giscus는 Footer override로 이동.
				Footer: './src/components/Footer.astro',
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/ycra-dev' },
				{ icon: 'rss', label: 'RSS', href: '/rss.xml' },
			],
			sidebar: [
				// Blog 네비게이션은 starlight-blog 플러그인이 관리 (사이드바 자동 주입)
				{
					label: 'TIL',
					collapsed: true,
					items: [{ autogenerate: { directory: 'til' } }],
				},
			],
		}),
		sitemap({
			serialize(item) {
				const path = new URL(item.url).pathname.replace(/^\/|\/$/g, '');
				item.lastmod = lastmodMap.get(path) ?? new Date();
				return item;
			},
		}),
	],
});
