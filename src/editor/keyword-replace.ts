export interface KeywordReplaceResult {
  html: string;
  replaced: boolean;
}

export interface HighlightResult {
  html: string;
  count: number;
}

interface Range {
  start: number;
  end: number;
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

  .ui-editor-highlight-block {
    background: rgba(255, 224, 130, 0.5);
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

function normalizeSearchTerm(value: string): string {
  return value.replace(/\s+/g, '');
}

function buildCompactedText(content: string): { compact: string; positions: number[] } {
  let compact = '';
  const positions: number[] = [];

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    if (/\s/.test(char)) {
      continue;
    }

    compact += char;
    positions.push(index);
  }

  return { compact, positions };
}

function findRangesIgnoringWhitespace(content: string, searchTerm: string): Range[] {
  const normalizedSearch = normalizeSearchTerm(searchTerm);
  if (!normalizedSearch) {
    return [];
  }

  const { compact, positions } = buildCompactedText(content);
  if (!compact) {
    return [];
  }

  const ranges: Range[] = [];
  let fromIndex = 0;

  while (fromIndex < compact.length) {
    const matchIndex = compact.indexOf(normalizedSearch, fromIndex);
    if (matchIndex < 0) {
      break;
    }

    const start = positions[matchIndex];
    const end = positions[matchIndex + normalizedSearch.length - 1] + 1;
    ranges.push({ start, end });
    fromIndex = matchIndex + normalizedSearch.length;
  }

  return ranges;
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

function replaceTextTagByMatcher(
  html: string,
  searchTerm: string,
  replacer: (content: string, firstRange: Range) => string
): KeywordReplaceResult {
  const normalizedSearch = normalizeSearchTerm(searchTerm);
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

    const ranges = findRangesIgnoringWhitespace(content, searchTerm);
    if (ranges.length === 0) {
      continue;
    }

    const replacedContent = replacer(content, ranges[0]);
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

function applyRange(content: string, range: Range, value: string): string {
  return `${content.slice(0, range.start)}${value}${content.slice(range.end)}`;
}

export function replaceTextBySearch(
  html: string,
  searchTerm: string,
  replacement: string
): KeywordReplaceResult {
  return replaceTextTagByMatcher(html, searchTerm, (content, firstRange) => {
    return applyRange(content, firstRange, escapeHtmlText(replacement));
  });
}

export function replaceTextBlockBySearch(
  html: string,
  searchTerm: string,
  replacement: string
): KeywordReplaceResult {
  return replaceTextTagByMatcher(
    html,
    searchTerm,
    () => escapeHtmlText(replacement)
  );
}

export function highlightSearchInHtml(html: string, searchTerm: string): HighlightResult {
  const normalizedSearch = normalizeSearchTerm(searchTerm);
  if (!normalizedSearch) {
    return { html, count: 0 };
  }

  let output = html;
  let count = 0;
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

    const ranges = findRangesIgnoringWhitespace(content, searchTerm);
    if (ranges.length === 0) {
      continue;
    }

    let highlighted = content;
    for (let index = ranges.length - 1; index >= 0; index -= 1) {
      highlighted = applyRange(
        highlighted,
        ranges[index],
        `<span class="ui-editor-highlight">${highlighted.slice(ranges[index].start, ranges[index].end)}</span>`
      );
    }

    const openEnd = fullMatch.indexOf('>') + 1;
    const closeStart = fullMatch.lastIndexOf('</');
    const replacedTag = `${fullMatch.slice(0, openEnd)}${highlighted}${fullMatch.slice(closeStart)}`;

    replacements.push({
      start,
      length: fullMatch.length,
      tag: replacedTag,
      matchedCount: ranges.length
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

export function highlightSearchBlockInHtml(html: string, searchTerm: string): HighlightResult {
  const normalizedSearch = normalizeSearchTerm(searchTerm);
  if (!normalizedSearch) {
    return { html, count: 0 };
  }

  let output = html;
  let count = 0;
  const replacements: Array<{ start: number; length: number; tag: string }> = [];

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

    const ranges = findRangesIgnoringWhitespace(content, searchTerm);
    if (ranges.length === 0) {
      continue;
    }

    const openEnd = fullMatch.indexOf('>') + 1;
    const closeStart = fullMatch.lastIndexOf('</');
    const replacedTag = `${fullMatch.slice(0, openEnd)}<span class="ui-editor-highlight-block">${content}</span>${fullMatch.slice(closeStart)}`;

    replacements.push({
      start,
      length: fullMatch.length,
      tag: replacedTag
    });
    count += 1;
  }

  for (let index = replacements.length - 1; index >= 0; index -= 1) {
    const item = replacements[index];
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
