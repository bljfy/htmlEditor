import { describe, expect, it } from 'vitest';
import {
  applyEdit,
  createPreviewHtml,
  extractEditableTargets
} from '../../src/editor/html-editor.js';

describe('extractEditableTargets', () => {
  it('extracts text and image targets in document order', () => {
    const html = '<section><h1>Hello</h1><img src="/hero.png" alt="hero"><p>World</p></section>';

    expect(extractEditableTargets(html)).toEqual([
      { id: 'node-1', kind: 'text', tagName: 'h1', value: 'Hello' },
      { id: 'node-2', kind: 'image', tagName: 'img', value: '/hero.png' },
      { id: 'node-3', kind: 'text', tagName: 'p', value: 'World' }
    ]);
  });
});

describe('applyEdit', () => {
  it('updates text target content and escapes html-sensitive characters', () => {
    const html = '<main><p>Hello</p></main>';

    const updated = applyEdit(html, {
      id: 'node-1',
      kind: 'text',
      value: 'A < B & C'
    });

    expect(updated).toBe('<main><p>A &lt; B &amp; C</p></main>');
  });

  it('updates existing image src', () => {
    const html = '<main><img src="/before.png" alt="x"></main>';

    const updated = applyEdit(html, {
      id: 'node-1',
      kind: 'image',
      value: '/after.png'
    });

    expect(updated).toBe('<main><img src="/after.png" alt="x"></main>');
  });

  it('adds image src when missing', () => {
    const html = '<main><img alt="x"></main>';

    const updated = applyEdit(html, {
      id: 'node-1',
      kind: 'image',
      value: '/new.png'
    });

    expect(updated).toBe('<main><img src="/new.png" alt="x"></main>');
  });

  it('throws when target does not exist', () => {
    expect(() =>
      applyEdit('<p>Hello</p>', {
        id: 'node-2',
        kind: 'text',
        value: 'Nope'
      })
    ).toThrow('Editable target not found: node-2');
  });
});

describe('createPreviewHtml', () => {
  it('injects data-ui-editor-id markers for clickable preview elements', () => {
    const html = '<main><h1>Title</h1><img src="/pic.png"><p>Body</p></main>';

    const preview = createPreviewHtml(html);

    expect(preview).toBe(
      '<main><h1 data-ui-editor-id="node-1">Title</h1><img data-ui-editor-id="node-2" src="/pic.png"><p data-ui-editor-id="node-3">Body</p></main>'
    );
  });
});
