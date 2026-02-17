import { useState, type ChangeEvent } from 'react';
import { replaceByKeyword, type ReplaceMode } from './editor/keyword-replace.js';

const sampleHtml = '<main><h1>欢迎使用编辑器</h1><img src="/hero.png" alt="封面图"><p>这里的文字可以修改</p></main>';

export function App() {
  const [htmlInput, setHtmlInput] = useState(sampleHtml);
  const [previewHtml, setPreviewHtml] = useState(sampleHtml);
  const [keyword, setKeyword] = useState('');
  const [nextValue, setNextValue] = useState('');
  const [mode, setMode] = useState<ReplaceMode>('text');
  const [errorMessage, setErrorMessage] = useState('');

  function clearError(): void {
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function loadHtml(html: string): void {
    setPreviewHtml(html);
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
    const source = htmlInput;
    const result = replaceByKeyword(source, keyword, nextValue, mode);

    if (!result.replaced) {
      setErrorMessage('未找到匹配关键词，请调整关键词后重试');
      return;
    }

    setHtmlInput(result.html);
    setPreviewHtml(result.html);
    clearError();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <header className="rounded-2xl border border-orange-200 bg-white/80 p-6 shadow-lg backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-600">MVP</p>
        <h1 className="mt-2 text-3xl font-black text-slate-900">可视化 HTML 编辑器</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-700">
          支持渲染完整 HTML（含脚本），并通过关键词直接查找替换文本标签内容或图片 src。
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
          <h2 className="text-lg font-bold">关键词替换</h2>

          <label className="mt-3 block text-sm font-medium" htmlFor="replace-mode">
            替换模式
          </label>
          <select
            id="replace-mode"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            value={mode}
            onChange={(event) => setMode(event.target.value as ReplaceMode)}
          >
            <option value="text">文本标签内容</option>
            <option value="image">图片 src</option>
          </select>

          <label className="mt-3 block text-sm font-medium" htmlFor="keyword-input">
            关键词
          </label>
          <input
            id="keyword-input"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />

          <label className="mt-3 block text-sm font-medium" htmlFor="next-value-input">
            替换为
          </label>
          <input
            id="next-value-input"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            value={nextValue}
            onChange={(event) => setNextValue(event.target.value)}
          />

          <button
            type="button"
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            onClick={handleReplace}
          >
            执行替换
          </button>
          <p className="mt-3 text-xs text-slate-600">
            文本模式：匹配到第一个包含关键词的文本标签并替换标签内容；图片模式：匹配到第一个包含关键词的
            <code>img</code>
            标签并替换
            <code>src</code>。
          </p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow">
        <h2 className="text-lg font-bold">预览区</h2>
        <p className="mt-1 text-sm text-slate-600">使用 iframe srcDoc 预览，可渲染完整 HTML 页面。</p>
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
