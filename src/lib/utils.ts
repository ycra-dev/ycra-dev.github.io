import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

/** 2026. 6. 21. 형식 (기존 starlight-blog 표기와 동일한 ko-KR medium) */
export function formatDate(date: Date) {
	return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(date);
}

/** 2026.06.21 형식 (목록용) */
export function formatDateShort(date: Date) {
	const p = new Intl.DateTimeFormat('ko-KR', {
		year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
	}).formatToParts(date);
	const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
	return `${get('year')}.${get('month')}.${get('day')}`;
}

/**
 * 읽기 시간(분). 기존 starlight-blog와 같은 기준:
 * Intl.Segmenter(ko) 단어 수 ÷ 213 wpm, 올림.
 * 마크다운 원문에서 코드펜스·frontmatter 성격이 아닌 본문만 센다.
 */
export function readingTime(markdown: string) {
	const text = markdown
		.replace(/```[\s\S]*?```/g, ' ') // 코드펜스(PlantUML 포함)
		.replace(/^import .*$/gm, ' ') // MDX import
		.replace(/<[^>]+>/g, ' ');
	let words = 0;
	for (const s of new Intl.Segmenter('ko', { granularity: 'word' }).segment(text)) {
		if (s.isWordLike) words++;
	}
	return `${Math.max(1, Math.ceil(words / 213))}분 읽기`;
}

/** 태그 → URL 세그먼트 (기존 /blog/tags/* 경로와 동일: 소문자, 공백은 -) */
export function tagSlug(tag: string) {
	return tag.trim().toLowerCase().replace(/\s+/g, '-');
}
