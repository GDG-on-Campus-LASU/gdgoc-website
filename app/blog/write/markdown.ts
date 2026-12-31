import TurndownService from 'turndown';
import { marked } from 'marked';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
});

turndown.addRule('strikethrough', {
  filter: ['del', 's'],
  replacement: (content) => `~~${content}~~`,
});

turndown.addRule('codeBlock', {
  filter: (node) => node.nodeName === 'PRE',
  replacement: (_content, node) => {
    const code = (node.textContent ?? '').replace(/\n+$/, '');
    return `\n\n\`\`\`\n${code}\n\`\`\`\n\n`;
  },
});

// Pictures pasted along with text can hold the whole file. The chapter API would drop them, so they never count towards the limit.
turndown.addRule('embeddedPicture', {
  filter: (node) => node.nodeName === 'IMG' && !/^(https:|\/gallery\/photos\/)/i.test(node.getAttribute('src') ?? ''),
  replacement: () => '',
});

export function htmlToMarkdown(html: string): string {
  return turndown
    .turndown(html)
    .replace(/\u00a0/g, ' ')
    .trim();
}

export function markdownToHtml(markdown: string): string {
  if (!markdown.trim()) return '';
  return marked.parse(markdown, { async: false, gfm: true });
}
