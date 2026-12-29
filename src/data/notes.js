// Build notes live in src/notes. One with `draft: true` never reaches the live site.
// To read drafts: npm run dev, or DRAFTS=1 npm run build.
const all = Object.values(import.meta.glob('../notes/*.md', { eager: true }));
const showDrafts = import.meta.env.DEV || process.env.DRAFTS === '1';
export const notes = all.filter((n) => showDrafts || !n.frontmatter.draft).sort((a, b) => a.frontmatter.order - b.frontmatter.order).map((n) => ({ ...n.frontmatter, slug: n.file.split('/').pop().replace('.md', ''), Content: n.Content }));
