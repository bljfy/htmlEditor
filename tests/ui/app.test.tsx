// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const assetHtml = readFileSync(resolve(testDir, '../../assets/index.html'), 'utf8');

describe('App', () => {
  it('replaces text content by keyword', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><h1>Hello</h1><p>Body</p></main>'
      }
    });

    fireEvent.click(screen.getByRole('button', { name: '加载 HTML' }));
    fireEvent.change(screen.getByLabelText('关键词'), { target: { value: 'Hello' } });
    fireEvent.change(screen.getByLabelText('替换为'), { target: { value: 'Updated title' } });
    fireEvent.click(screen.getByRole('button', { name: '执行替换' }));

    const htmlInput = screen.getByLabelText('HTML 输入') as HTMLTextAreaElement;
    expect(htmlInput.value.includes('<h1>Updated title</h1>')).toBe(true);
  });

  it('replaces image src by keyword', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><img src="/before.png" alt="Cover"></main>'
      }
    });

    fireEvent.click(screen.getByRole('button', { name: '加载 HTML' }));
    fireEvent.change(screen.getByLabelText('替换模式'), { target: { value: 'image' } });
    fireEvent.change(screen.getByLabelText('关键词'), { target: { value: 'Cover' } });
    fireEvent.change(screen.getByLabelText('替换为'), { target: { value: '/after.png' } });
    fireEvent.click(screen.getByRole('button', { name: '执行替换' }));

    const htmlInput = screen.getByLabelText('HTML 输入') as HTMLTextAreaElement;
    expect(htmlInput.value.includes('src="/after.png"')).toBe(true);
  });

  it('loads the html test file from assets', async () => {
    render(<App />);

    const fileInput = screen.getByLabelText('上传 HTML 文件');
    const htmlFile = new File([assetHtml], 'index.html', { type: 'text/html' });
    fireEvent.change(fileInput, { target: { files: [htmlFile] } });

    const htmlInput = screen.getByLabelText('HTML 输入');
    await screen.findByDisplayValue(/<!doctype html>/i);
    const loadedHtml = (htmlInput as HTMLTextAreaElement).value;
    expect(loadedHtml.includes('<!doctype html>')).toBe(true);
    expect(loadedHtml.includes('建筑方案视觉展示')).toBe(true);
  });
});
