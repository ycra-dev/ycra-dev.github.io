import type { APIContext } from 'astro';
import { blogFeed } from '@lib/rss';

// 예전 구독 주소 유지용 (블로그 피드와 동일)
export const GET = (context: APIContext) => blogFeed(context);
