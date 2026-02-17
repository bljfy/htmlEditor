export type ReplaceMode = 'text' | 'image';

export interface KeywordReplaceResult {
  html: string;
  replaced: boolean;
}

const textPattern = /<([a-zA-Z][\w:-]*)([^>]*)>([^<]*)<\/([a-zA-Z][\w:-]*)>/g;
const imagePattern = /<img\b[^>]*>/g;
const ignoredTextTags = new Set(['script', 'style', 'title']);

function escapeHtmlText(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtmlAttribute(value: string): string {
  return escapeHtmlText(value).replaceAll('"', '&quot;');
}

function replaceTextContentByKeyword(
  html: string,
  keyword: string,
  nextValue: string
): KeywordReplaceResult {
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

    if (!content.includes(keyword)) {
      continue;
    }

    const openEnd = fullMatch.indexOf('>') + 1;
    const closeStart = fullMatch.lastIndexOf('</');
    const replacement = `${fullMatch.slice(0, openEnd)}${escapeHtmlText(nextValue)}${fullMatch.slice(closeStart)}`;
    return {
      html: `${html.slice(0, start)}${replacement}${html.slice(start + fullMatch.length)}`,
      replaced: true
    };
  }

  return { html, replaced: false };
}

function replaceImageSrcByKeyword(
  html: string,
  keyword: string,
  nextValue: string
): KeywordReplaceResult {
  for (const match of html.matchAll(imagePattern)) {
    const [imageTag] = match;
    const start = match.index;
    if (start === undefined) {
      continue;
    }

    if (!imageTag.includes(keyword)) {
      continue;
    }

    const encodedValue = escapeHtmlAttribute(nextValue);
    const replacement = /\bsrc\s*=\s*(['"]).*?\1/i.test(imageTag)
      ? imageTag.replace(/\bsrc\s*=\s*(['"]).*?\1/i, `src="${encodedValue}"`)
      : imageTag.replace(/<img\b/i, `<img src="${encodedValue}"`);

    return {
      html: `${html.slice(0, start)}${replacement}${html.slice(start + imageTag.length)}`,
      replaced: true
    };
  }

  return { html, replaced: false };
}

export function replaceByKeyword(
  html: string,
  keyword: string,
  nextValue: string,
  mode: ReplaceMode
): KeywordReplaceResult {
  if (!keyword.trim()) {
    return { html, replaced: false };
  }

  if (mode === 'image') {
    return replaceImageSrcByKeyword(html, keyword, nextValue);
  }

  return replaceTextContentByKeyword(html, keyword, nextValue);
}
