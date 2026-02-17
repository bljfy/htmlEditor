export type EditableKind = 'text' | 'image';

export interface EditableTarget {
  id: string;
  kind: EditableKind;
  tagName: string;
  value: string;
}

export type EditOperation =
  | {
      id: string;
      kind: 'text';
      value: string;
    }
  | {
      id: string;
      kind: 'image';
      value: string;
    };

interface MatchRecord {
  kind: EditableKind;
  start: number;
  end: number;
  fullMatch: string;
  tagName: string;
  openTag?: string;
  closeTag?: string;
  value: string;
}

const textElementPattern =
  /<([a-zA-Z][\w:-]*)([^>]*)>([^<]+)<\/([a-zA-Z][\w:-]*)>/g;
const imageElementPattern = /<img\b[^>]*>/g;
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

function extractImageSrc(imageTag: string): string {
  const srcMatch = imageTag.match(/\bsrc\s*=\s*(['"])(.*?)\1/i);
  return srcMatch ? srcMatch[2] : '';
}

function listMatchRecords(html: string): MatchRecord[] {
  const records: MatchRecord[] = [];

  for (const textMatch of html.matchAll(textElementPattern)) {
    const [fullMatch, openName, , rawText, closeName] = textMatch;
    const matchStart = textMatch.index;

    if (matchStart === undefined) {
      continue;
    }

    if (openName.toLowerCase() !== closeName.toLowerCase()) {
      continue;
    }

    const normalizedName = openName.toLowerCase();
    if (ignoredTextTags.has(normalizedName)) {
      continue;
    }

    if (rawText.trim().length === 0) {
      continue;
    }

    const openingTagEnd = fullMatch.indexOf('>') + 1;
    const closingTagStart = fullMatch.lastIndexOf('</');

    records.push({
      kind: 'text',
      start: matchStart,
      end: matchStart + fullMatch.length,
      fullMatch,
      tagName: normalizedName,
      openTag: fullMatch.slice(0, openingTagEnd),
      closeTag: fullMatch.slice(closingTagStart),
      value: rawText
    });
  }

  for (const imageMatch of html.matchAll(imageElementPattern)) {
    const [fullMatch] = imageMatch;
    const matchStart = imageMatch.index;

    if (matchStart === undefined) {
      continue;
    }

    records.push({
      kind: 'image',
      start: matchStart,
      end: matchStart + fullMatch.length,
      fullMatch,
      tagName: 'img',
      value: extractImageSrc(fullMatch)
    });
  }

  return records.slice().sort((left, right) => left.start - right.start);
}

export function extractEditableTargets(html: string): EditableTarget[] {
  return listMatchRecords(html).map((record, index) => ({
    id: `node-${index + 1}`,
    kind: record.kind,
    tagName: record.tagName,
    value: record.value
  }));
}

export function applyEdit(html: string, operation: EditOperation): string {
  const records = listMatchRecords(html);
  const targetIndex = Number(operation.id.replace('node-', '')) - 1;
  const targetRecord = records[targetIndex];

  if (!targetRecord) {
    throw new Error(`Editable target not found: ${operation.id}`);
  }

  if (targetRecord.kind !== operation.kind) {
    throw new Error(`Editable target kind mismatch: ${operation.id}`);
  }

  let replacement = targetRecord.fullMatch;

  if (operation.kind === 'text') {
    replacement = `${targetRecord.openTag}${escapeHtmlText(operation.value)}${targetRecord.closeTag}`;
  } else {
    const encodedSrc = escapeHtmlAttribute(operation.value);

    if (/\bsrc\s*=\s*(['"]).*?\1/i.test(targetRecord.fullMatch)) {
      replacement = targetRecord.fullMatch.replace(
        /\bsrc\s*=\s*(['"]).*?\1/i,
        `src="${encodedSrc}"`
      );
    } else {
      replacement = targetRecord.fullMatch.replace(/<img\b/i, `<img src="${encodedSrc}"`);
    }
  }

  return `${html.slice(0, targetRecord.start)}${replacement}${html.slice(targetRecord.end)}`;
}

export function createPreviewHtml(html: string): string {
  const records = listMatchRecords(html);
  let output = html;

  for (let index = records.length - 1; index >= 0; index -= 1) {
    const record = records[index];
    const nodeId = `node-${index + 1}`;
    const source = output.slice(record.start, record.end);

    if (record.kind === 'image') {
      const tagged = source.includes('data-ui-editor-id=')
        ? source.replace(/data-ui-editor-id=(['"]).*?\1/i, `data-ui-editor-id="${nodeId}"`)
        : source.replace(/<img\b/i, `<img data-ui-editor-id="${nodeId}"`);
      output = `${output.slice(0, record.start)}${tagged}${output.slice(record.end)}`;
      continue;
    }

    const tagEndIndex = source.indexOf('>');
    const openingTag = source.slice(0, tagEndIndex + 1);
    const taggedOpeningTag = openingTag.includes('data-ui-editor-id=')
      ? openingTag.replace(/data-ui-editor-id=(['"]).*?\1/i, `data-ui-editor-id="${nodeId}"`)
      : openingTag.replace(/<([a-zA-Z][\w:-]*)/, `<$1 data-ui-editor-id="${nodeId}"`);
    const tagged = `${taggedOpeningTag}${source.slice(tagEndIndex + 1)}`;
    output = `${output.slice(0, record.start)}${tagged}${output.slice(record.end)}`;
  }

  return output;
}
