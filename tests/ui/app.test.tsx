// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const assetHtml = readFileSync(resolve(testDir, '../../assets/index.html'), 'utf8');

describe('App', () => {
  it('highlights searched text in preview', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><h1>Hello world</h1><p>Body</p></main>'
      }
    });

    fireEvent.change(screen.getByLabelText('查找词'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: '查找高亮' }));

    expect(screen.getByText('当前找到：1 处')).toBeInTheDocument();
    const frame = screen.getByTitle('HTML 预览') as HTMLIFrameElement;
    expect(frame.srcdoc.includes('ui-editor-highlight')).toBe(true);
  });

  it('highlights whole block in preview', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><p>第一段</p><p>第二段内容</p></main>'
      }
    });

    fireEvent.change(screen.getByLabelText('查找词'), { target: { value: '二 段' } });
    fireEvent.click(screen.getByRole('button', { name: '查找高亮整段' }));

    expect(screen.getByText('当前找到：1 处')).toBeInTheDocument();
    const frame = screen.getByTitle('HTML 预览') as HTMLIFrameElement;
    expect(frame.srcdoc.includes('ui-editor-highlight-block')).toBe(true);
  });

  it('replaces text by search term', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><h1>Hello world</h1><p>Body</p></main>'
      }
    });

    fireEvent.click(screen.getByRole('button', { name: '加载 HTML' }));
    fireEvent.change(screen.getByLabelText('查找词'), { target: { value: 'wo rld' } });
    fireEvent.change(screen.getByLabelText('替换词'), { target: { value: 'Codex' } });
    fireEvent.click(screen.getByRole('button', { name: '替换查找词' }));

    const htmlInput = screen.getByLabelText('HTML 输入') as HTMLTextAreaElement;
    expect(htmlInput.value.includes('<h1>Hello Codex</h1>')).toBe(true);
  });

  it('shows alert when term is not found', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('查找词'), { target: { value: '不存在' } });
    fireEvent.change(screen.getByLabelText('替换词'), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: '替换查找词' }));

    expect(screen.getByRole('alert')).toHaveTextContent('未找到查找词，请确认后重试');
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

  it('replaces whole paragraph content by searched term', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><p>这里是一整段内容</p></main>'
      }
    });

    fireEvent.change(screen.getByLabelText('查找词'), { target: { value: '整段' } });
    fireEvent.change(screen.getByLabelText('替换词'), { target: { value: '新的整段文本' } });
    fireEvent.click(screen.getByRole('button', { name: '替换整段' }));

    const htmlInput = screen.getByLabelText('HTML 输入') as HTMLTextAreaElement;
    expect(htmlInput.value.includes('<p>新的整段文本</p>')).toBe(true);
  });

  it('exports current html as file', () => {
    render(<App />);

    const createObjectUrlMock = vi.fn(() => 'blob:mock-url');
    const revokeObjectUrlMock = vi.fn();
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = createObjectUrlMock;
    URL.revokeObjectURL = revokeObjectUrlMock;

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    fireEvent.click(screen.getByRole('button', { name: '导出 HTML' }));

    expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlMock).toHaveBeenCalledWith('blob:mock-url');

    clickSpy.mockRestore();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });
});
