import { useState, type ChangeEvent } from 'react';
import {
  highlightSearchBlockInHtml,
  highlightSearchInHtml,
  replaceTextBlockBySearch,
  replaceTextBySearch
} from './editor/keyword-replace.js';

const sampleHtml = '<main><h1>欢迎使用编辑器</h1><img src="/hero.png" alt="封面图"><p>这里的文字可以修改</p></main>';

export function App() {
  const [htmlInput, setHtmlInput] = useState(sampleHtml);
  const [previewHtml, setPreviewHtml] = useState(sampleHtml);
  const [searchTerm, setSearchTerm] = useState('');
  const [replacement, setReplacement] = useState('');
  const [foundCount, setFoundCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  function clearError(): void {
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function loadHtml(html: string): void {
    setPreviewHtml(html);
    setFoundCount(0);
    clearError();
  }

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setHtmlInput(content);
      loadHtml(content);
    };
    reader.onerror = () => {
      setErrorMessage('读取 HTML 文件失败');
    };
    reader.readAsText(file);
  }

  function handleReplace(): void {
    const result = replaceTextBySearch(htmlInput, searchTerm, replacement);
    if (!result.replaced) {
      setErrorMessage('未找到查找词，请确认后重试');
      return;
    }

    setHtmlInput(result.html);
    setPreviewHtml(result.html);
    setFoundCount(0);
    clearError();
  }

  function handleReplaceBlock(): void {
    const result = replaceTextBlockBySearch(htmlInput, searchTerm, replacement);
    if (!result.replaced) {
      setErrorMessage('未找到查找词，请确认后重试');
      return;
    }

    setHtmlInput(result.html);
    setPreviewHtml(result.html);
    setFoundCount(0);
    clearError();
  }

  function handleFindHighlight(): void {
    const result = highlightSearchInHtml(htmlInput, searchTerm);
    if (result.count === 0) {
      setErrorMessage('未找到查找词，请确认后重试');
      setPreviewHtml(htmlInput);
      setFoundCount(0);
      return;
    }

    setPreviewHtml(result.html);
    setFoundCount(result.count);
    clearError();
  }

  function handleFindBlockHighlight(): void {
    const result = highlightSearchBlockInHtml(htmlInput, searchTerm);
    if (result.count === 0) {
      setErrorMessage('未找到查找词，请确认后重试');
      setPreviewHtml(htmlInput);
      setFoundCount(0);
      return;
    }

    setPreviewHtml(result.html);
    setFoundCount(result.count);
    clearError();
  }

  function handleExport(): void {
    const file = new Blob([htmlInput], { type: 'text/html;charset=utf-8' });
    const objectUrl = URL.createObjectURL(file);

    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = 'edited.html';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(objectUrl);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <header className="rounded-2xl border border-orange-200 bg-white/80 p-6 shadow-lg backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-600">MVP</p>
        <h1 className="mt-2 text-3xl font-black text-slate-900">可视化 HTML 编辑器</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-700">
          先查找并高亮，再选择替换单词或整段文字。
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-[var(--panel-bg)] p-5 shadow">
          <h2 className="text-lg font-bold">源码输入区</h2>
          <label className="mt-3 block text-sm font-medium" htmlFor="html-text-input">
            HTML 输入
          </label>
          <textarea
            id="html-text-input"
            className="mt-2 h-52 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800"
            value={htmlInput}
            onChange={(event) => setHtmlInput(event.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
              onClick={() => loadHtml(htmlInput)}
            >
              加载 HTML
            </button>
            <button
              type="button"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              onClick={handleExport}
            >
              导出 HTML
            </button>
            <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
              上传 HTML 文件
              <input
                aria-label="上传 HTML 文件"
                className="hidden"
                type="file"
                accept=".html,text/html"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-[var(--panel-bg)] p-5 shadow">
          <h2 className="text-lg font-bold">文字替换</h2>

          <label className="mt-3 block text-sm font-medium" htmlFor="search-term-input">
            查找词
          </label>
          <input
            id="search-term-input"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <label className="mt-3 block text-sm font-medium" htmlFor="replacement-input">
            替换词
          </label>
          <input
            id="replacement-input"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            value={replacement}
            onChange={(event) => setReplacement(event.target.value)}
          />

          <button
            type="button"
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            onClick={handleFindHighlight}
          >
            查找高亮
          </button>
          <button
            type="button"
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            onClick={handleFindBlockHighlight}
          >
            查找高亮整段
          </button>
          <button
            type="button"
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            onClick={handleReplace}
          >
            替换查找词
          </button>
          <button
            type="button"
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            onClick={handleReplaceBlock}
          >
            替换整段
          </button>
          <p className="mt-3 text-xs text-slate-600">当前找到：{foundCount} 处</p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow">
        <h2 className="text-lg font-bold">预览区</h2>
        <p className="mt-1 text-sm text-slate-600">使用 iframe 预览完整 HTML 页面。</p>
        <iframe
          title="HTML 预览"
          className="mt-3 h-[560px] w-full rounded-xl border border-dashed border-slate-300 bg-white"
          srcDoc={previewHtml}
        />
      </section>

      {errorMessage ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
