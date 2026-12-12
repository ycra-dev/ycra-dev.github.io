// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import expressiveCode from 'astro-expressive-code';
import pagefind from 'astro-pagefind';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import remarkPlantuml from './plugins/remark-plantuml.mjs';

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

const lastmodMap = buildLastmodMap('./src/content');

// Astro 6.4부터 마크다운은 markdown.processor(unified)로 처리되고, gfm 기본값과
// Expressive Code의 rehype 플러그인도 processor 쪽에만 들어간다. 그런데 @astrojs/mdx 5.x는
// 여전히 markdown.gfm·markdown.rehypePlugins만 읽어서 .mdx 글에서는 표(GFM)와 코드블록이 빠진다.
// → mdx 옵션 객체를 넘겨두고, config:done 시점(mdx가 옵션을 읽기 직전)에 processor의 플러그인을 복사한다.
/** @type {Record<string, any>} */
const mdxOptions = { gfm: true, smartypants: true };
/** @type {import('astro').AstroIntegration} */
const mdxProcessorBridge = {
	name: 'mdx-processor-bridge',
	hooks: {
		'astro:config:done': ({ config }) => {
			const processorRehype = /** @type {any} */ (config.markdown).processor?.options?.rehypePlugins ?? [];
			mdxOptions.rehypePlugins = [...config.markdown.rehypePlugins, ...processorRehype];
		},
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://ycra-dev.github.io',
	// 기존(Starlight) URL과 동일하게 항상 끝에 / — Giscus pathname 매핑도 이 경로를 쓴다
	trailingSlash: 'always',
	markdown: {
		// NOTE: Astro 6.4에서 markdown.remarkPlugins는 deprecated(빌드 경고 1줄)이지만,
		// @astrojs/mdx 5.x가 이 값만 읽으므로 .mdx에도 PlantUML을 적용하려면 여기 둬야 한다.
		// Astro 7 + @astrojs/mdx 8로 올릴 때 markdown.processor(unified({ remarkPlugins }))로 옮긴다.
		remarkPlugins: [remarkPlantuml],
	},
	vite: {
		plugins: [tailwindcss()],
		cacheDir: '/tmp/.vite',
	},
	integrations: [
		// expressiveCode는 mdx보다 먼저 등록해야 한다
		expressiveCode({
			themes: ['github-dark', 'github-light'],
			// 사이트 다크모드는 <html class="dark">로 전환된다
			themeCssSelector: (theme) => (theme.type === 'dark' ? '.dark' : ':root:not(.dark)'),
			useDarkModeMediaQuery: false,
			shiki: {
				// Shiki에 없는 코드펜스 언어 ID를 가까운 문법으로 매핑 (하이라이팅 폴백·빌드 경고 방지)
				langAlias: {
					assembly: 'asm',
					jinja2: 'jinja',
					mixal: 'asm', // Knuth MIX 어셈블리 — 전용 문법 없어 asm으로 근사
				},
			},
			styleOverrides: {
				borderRadius: '0.5rem',
				codeFontFamily: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
			},
		}),
		// 브리지는 mdx보다 먼저 와야 mdx의 config:done 전에 옵션이 채워진다
		mdxProcessorBridge,
		mdx(mdxOptions),
		sitemap({
			serialize(item) {
				const path = new URL(item.url).pathname.replace(/^\/|\/$/g, '');
				item.lastmod = lastmodMap.get(path) ?? new Date();
				return item;
			},
		}),
		pagefind(),
	],
});
