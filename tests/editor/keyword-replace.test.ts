import { describe, expect, it } from 'vitest';
import {
  highlightSearchBlockInHtml,
  highlightSearchInHtml,
  replaceTextBlockBySearch,
  replaceTextBySearch
} from '../../src/editor/keyword-replace.js';

describe('replaceTextBySearch', () => {
  it('replaces only searched word in text content', () => {
    const html = '<main><h1>建筑方案视觉展示</h1><p>内容介绍</p></main>';

    const result = replaceTextBySearch(html, '建筑方案', '项目总览');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><h1>项目总览视觉展示</h1><p>内容介绍</p></main>');
  });

  it('replaces first matched text occurrence only', () => {
    const html = '<main><p>标题</p><p>标题</p></main>';

    const result = replaceTextBySearch(html, '标题', '新标题');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><p>新标题</p><p>标题</p></main>');
  });

  it('does not replace image attributes', () => {
    const html = '<main><img src="/before.png" alt="标题"></main>';

    const result = replaceTextBySearch(html, '标题', '新标题');

    expect(result.replaced).toBe(false);
    expect(result.html).toBe(html);
  });

  it('replaces whole text block that contains searched term', () => {
    const html = '<main><p>这是一整段内容</p><p>第二段</p></main>';

    const result = replaceTextBlockBySearch(html, '整段', '新的整段内容');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><p>新的整段内容</p><p>第二段</p></main>');
  });

  it('highlights searched terms for preview', () => {
    const html = '<main><p>Hello world</p><p>Hello codex</p></main>';

    const result = highlightSearchInHtml(html, 'Hello');

    expect(result.count).toBe(2);
    expect(result.html.includes('ui-editor-highlight')).toBe(true);
    expect(result.html.includes('<span class="ui-editor-highlight">Hello</span> world')).toBe(true);
  });

  it('matches search term even when it contains spaces', () => {
    const html = '<main><p>Hello    world</p></main>';

    const result = replaceTextBySearch(html, 'He llo wo rld', 'Matched');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><p>Matched</p></main>');
  });

  it('highlights whole block containing searched term', () => {
    const html = '<main><p>这是第一段内容</p><p>这是第二段内容</p></main>';

    const result = highlightSearchBlockInHtml(html, '二 段');

    expect(result.count).toBe(1);
    expect(result.html.includes('ui-editor-highlight-block')).toBe(true);
    expect(result.html.includes('<p><span class="ui-editor-highlight-block">这是第二段内容</span></p>')).toBe(true);
  });
});
