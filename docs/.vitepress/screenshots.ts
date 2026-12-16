import type MarkdownIt from 'markdown-it';

// The user's check (2026-12-15): in the dark theme the manual shows the app in
// its dark theme too. A screenshot written as
//   ![…](/screenshots/de/tasks-board.webp)
// renders twice: the light picture and its dark twin under
// /screenshots/de/dark/tasks-board.webp; custom.css shows the one that fits
// the theme. Both load lazily, so the hidden one is not downloaded.
const SHOT = /^\/screenshots\/(de|en)\/([^/]+\.webp)$/;

export const darkTwin = (src: string): string | null => {
  const match = SHOT.exec(src);
  return match ? `/screenshots/${match[1]}/dark/${match[2]}` : null;
};

export function darkScreenshots(md: MarkdownIt): void {
  const image = md.renderer.rules.image!;
  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const src = token.attrGet('src') ?? '';
    const dark = darkTwin(src);
    if (!dark) return image(tokens, idx, options, env, self);
    token.attrSet('loading', 'lazy');
    token.attrSet('class', 'shot shot--light');
    const light = image(tokens, idx, options, env, self);
    token.attrSet('src', dark);
    token.attrSet('class', 'shot shot--dark');
    const darkHtml = image(tokens, idx, options, env, self);
    token.attrSet('src', src);
    return light + darkHtml;
  };
}
