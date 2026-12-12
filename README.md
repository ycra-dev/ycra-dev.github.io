# ycra.dev

Platform & AI Engineer의 개발 블로그

## Structure

- **Blog** (`src/content/blog/`) — 글. frontmatter `slug: blog/<id>`가 URL(`/blog/<id>/`)을 정한다
- **TIL** (`src/content/til/`) — 2026-02까지의 일일 학습 로그 아카이브 (URL 유지용, 새 글 없음)

## Tech Stack

- [Astro](https://astro.build/) + [Astro Micro](https://github.com/trevortylerlee/astro-micro) 테마 기반 (MIT, `LICENSE.astro-micro`)
- Tailwind CSS · Expressive Code · Pagefind(검색) · Giscus(댓글)
- PlantUML(빌드 타임 SVG, Java + Graphviz 필요) · Mermaid(클라이언트 렌더)

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build
npm run build

# Preview build
npm run preview
```

## License

MIT
