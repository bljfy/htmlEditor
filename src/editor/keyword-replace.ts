export interface KeywordReplaceResult {
  html: string;
  replaced: boolean;
}

const textPattern = /<([a-zA-Z][\w:-]*)([^>]*)>([^<]*)<\/([a-zA-Z][\w:-]*)>/g;
const ignoredTextTags = new Set(['script', 'style', 'title']);

function escapeHtmlText(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function replaceTextBySearch(
  html: string,
  searchTerm: string,
  replacement: string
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

    const contentIndex = content.indexOf(normalizedSearch);
    if (contentIndex < 0) {
      continue;
    }

    const replacedContent = `${content.slice(0, contentIndex)}${escapeHtmlText(replacement)}${content.slice(contentIndex + normalizedSearch.length)}`;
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
