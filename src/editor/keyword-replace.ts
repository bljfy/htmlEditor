export interface KeywordReplaceResult {
  html: string;
  replaced: boolean;
}

export interface HighlightResult {
  html: string;
  count: number;
}

const textPattern = /<([a-zA-Z][\w:-]*)([^>]*)>([^<]*)<\/([a-zA-Z][\w:-]*)>/g;
const ignoredTextTags = new Set(['script', 'style', 'title']);
const highlightStyle = `
<style id="ui-editor-highlight-style">
  .ui-editor-highlight {
    background: #ffe082;
    color: #3e2723;
    border-radius: 2px;
    padding: 0 2px;
    box-shadow: 0 0 0 1px rgba(255, 152, 0, 0.2) inset;
  }
</style>
`;

function escapeHtmlText(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function injectHighlightStyle(html: string): string {
  if (html.includes('ui-editor-highlight-style')) {
    return html;
  }

  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${highlightStyle}</head>`);
  }

  return `${highlightStyle}${html}`;
}

function replaceInFirstMatchedTextTag(
  html: string,
  searchTerm: string,
  replacer: (content: string, search: string) => string
): KeywordReplaceResult {
  const normalizedSearch = searchTerm.trim();
  if (!normalizedSearch) {
    return { html, replaced: false };
  }

  for (const match of html.matchAll(textPattern)) {
    const [fullMatch, openName, , content, closeName] = match;
    const start = match.index;
    if (start === undefined) {
      continue;
    }

    const normalizedOpen = openName.toLowerCase();
    const normalizedClose = closeName.toLowerCase();
    if (normalizedOpen !== normalizedClose || ignoredTextTags.has(normalizedOpen)) {
      continue;
    }

    if (!content.includes(normalizedSearch)) {
      continue;
    }

    const replacedContent = replacer(content, normalizedSearch);
    const openEnd = fullMatch.indexOf('>') + 1;
    const closeStart = fullMatch.lastIndexOf('</');
    const replacedTag = `${fullMatch.slice(0, openEnd)}${replacedContent}${fullMatch.slice(closeStart)}`;

    return {
      html: `${html.slice(0, start)}${replacedTag}${html.slice(start + fullMatch.length)}`,
      replaced: true
    };
  }

  return { html, replaced: false };
}

export function replaceTextBySearch(
  html: string,
  searchTerm: string,
  replacement: string
): KeywordReplaceResult {
  return replaceInFirstMatchedTextTag(html, searchTerm, (content, normalizedSearch) => {
    const contentIndex = content.indexOf(normalizedSearch);
    return `${content.slice(0, contentIndex)}${escapeHtmlText(replacement)}${content.slice(contentIndex + normalizedSearch.length)}`;
  });
}

export function replaceTextBlockBySearch(
  html: string,
  searchTerm: string,
  replacement: string
): KeywordReplaceResult {
  return replaceInFirstMatchedTextTag(
    html,
    searchTerm,
    () => escapeHtmlText(replacement)
  );
}

export function highlightSearchInHtml(html: string, searchTerm: string): HighlightResult {
  const normalizedSearch = searchTerm.trim();
  if (!normalizedSearch) {
    return { html, count: 0 };
  }

  const searchRegex = new RegExp(escapeRegExp(normalizedSearch), 'g');
  let count = 0;
  let output = html;
  const replacements: Array<{ start: number; length: number; tag: string; matchedCount: number }> = [];

  for (const match of html.matchAll(textPattern)) {
    const [fullMatch, openName, , content, closeName] = match;
    const start = match.index;
    if (start === undefined) {
      continue;
    }

    const normalizedOpen = openName.toLowerCase();
    const normalizedClose = closeName.toLowerCase();
    if (normalizedOpen !== normalizedClose || ignoredTextTags.has(normalizedOpen)) {
      continue;
    }

    if (!content.includes(normalizedSearch)) {
      continue;
    }

    const matchedCount = (content.match(searchRegex) ?? []).length;
    if (matchedCount === 0) {
      continue;
    }
    const highlightedContent = content.replace(
      searchRegex,
      '<span class="ui-editor-highlight">$&</span>'
    );
    const openEnd = fullMatch.indexOf('>') + 1;
    const closeStart = fullMatch.lastIndexOf('</');
    const replacedTag = `${fullMatch.slice(0, openEnd)}${highlightedContent}${fullMatch.slice(closeStart)}`;

    replacements.push({
      start,
      length: fullMatch.length,
      tag: replacedTag,
      matchedCount
    });
  }

  for (let index = replacements.length - 1; index >= 0; index -= 1) {
    const item = replacements[index];
    count += item.matchedCount;
    output = `${output.slice(0, item.start)}${item.tag}${output.slice(item.start + item.length)}`;
  }

  if (count === 0) {
    return { html, count: 0 };
  }

  return {
    html: injectHighlightStyle(output),
    count
  };
}
