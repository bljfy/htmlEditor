import { describe, expect, it } from 'vitest';
import { replaceTextBySearch } from '../../src/editor/keyword-replace.js';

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
});
