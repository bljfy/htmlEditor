import { describe, expect, it } from 'vitest';
import { replaceByKeyword } from '../../src/editor/keyword-replace.js';

describe('replaceByKeyword', () => {
  it('replaces first matched text tag content by keyword', () => {
    const html = '<main><h1>建筑方案视觉展示</h1><p>内容介绍</p></main>';

    const result = replaceByKeyword(html, '建筑方案', '项目总览', 'text');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><h1>项目总览</h1><p>内容介绍</p></main>');
  });

  it('replaces image src for matched image tag keyword', () => {
    const html = '<main><img src="/a.png" alt="主透视图"></main>';

    const result = replaceByKeyword(html, '主透视图', '/b.png', 'image');

    expect(result.replaced).toBe(true);
    expect(result.html).toBe('<main><img src="/b.png" alt="主透视图"></main>');
  });

  it('returns not replaced when no match found', () => {
    const html = '<main><p>标题</p></main>';

    const result = replaceByKeyword(html, '不存在的关键词', 'x', 'text');

    expect(result.replaced).toBe(false);
    expect(result.html).toBe(html);
  });
});
