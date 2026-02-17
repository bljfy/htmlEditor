import { useMemo, useState, type ChangeEvent, type MouseEvent } from 'react';
import {
  applySelectionEdit,
  initializeEditorSession,
  selectTarget,
  type EditorSessionState
} from './editor/mvp-controller.js';

const sampleHtml = '<main><h1>欢迎使用编辑器</h1><img src="/hero.png" alt="封面图"><p>这里的文字可以修改</p></main>';

export function App() {
  const [htmlInput, setHtmlInput] = useState(sampleHtml);
  const [session, setSession] = useState<EditorSessionState | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const selectedTarget = useMemo(() => {
    if (!session?.selectedTargetId) {
      return null;
    }
    return session.targets.find((target) => target.id === session.selectedTargetId) ?? null;
  }, [session]);

  function resetError(): void {
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function loadHtml(html: string): void {
    try {
      const nextSession = initializeEditorSession(html);
      setSession(nextSession);
      setDraftValue('');
      resetError();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'HTML 加载失败';
      setErrorMessage(message);
    }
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

  function handlePreviewClick(event: MouseEvent<HTMLElement>): void {
    if (!session) {
      return;
    }

    const clickedElement = (event.target as HTMLElement).closest('[data-ui-editor-id]');
    const targetId = clickedElement?.getAttribute('data-ui-editor-id');
    if (!targetId) {
      return;
    }

    try {
      const nextSession = selectTarget(session, targetId);
      const nextTarget = nextSession.targets.find((target) => target.id === targetId);
      setSession(nextSession);
      setDraftValue(nextTarget?.value ?? '');
      resetError();
    } catch (error) {
      const message = error instanceof Error ? error.message : '选中目标失败';
      setErrorMessage(message);
    }
  }

  function handleApplyEdit(): void {
    if (!session) {
      return;
    }

    try {
      const nextSession = applySelectionEdit(session, draftValue);
      const nextTarget = nextSession.targets.find(
        (target) => target.id === nextSession.selectedTargetId
      );
      setSession(nextSession);
      setDraftValue(nextTarget?.value ?? '');
      resetError();
    } catch (error) {
      const message = error instanceof Error ? error.message : '应用修改失败';
      setErrorMessage(message);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <header className="rounded-2xl border border-orange-200 bg-white/80 p-6 shadow-lg backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-600">MVP</p>
        <h1 className="mt-2 text-3xl font-black text-slate-900">可视化 HTML 编辑器</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-700">
          粘贴或上传 HTML，在预览区点击文字或图片后即可即时修改内容。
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
            className="mt-2 h-44 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800"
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
          <h2 className="text-lg font-bold">选中项编辑区</h2>
          <p className="mt-1 text-sm text-slate-700">
            当前选中：
            {' '}
            {selectedTarget ? `${selectedTarget.id} (${selectedTarget.kind})` : '无'}
          </p>
          <label className="mt-3 block text-sm font-medium" htmlFor="edit-value-input">
            编辑内容
          </label>
          <input
            id="edit-value-input"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            disabled={!selectedTarget}
            value={draftValue}
            onChange={(event) => setDraftValue(event.target.value)}
          />
          <button
            type="button"
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={!selectedTarget}
            onClick={handleApplyEdit}
          >
            应用修改
          </button>
          <h3 className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-700">可编辑目标列表</h3>
          <ul className="mt-2 max-h-44 overflow-auto rounded-xl border border-slate-200 bg-white p-2 text-xs">
            {(session?.targets ?? []).map((target) => (
              <li
                key={target.id}
                className={[
                  'rounded px-2 py-1',
                  selectedTarget?.id === target.id ? 'bg-orange-100 text-orange-900' : 'text-slate-700'
                ].join(' ')}
              >
                {target.id} - {target.kind} - {target.value}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow">
        <h2 className="text-lg font-bold">预览区</h2>
        <p className="mt-1 text-sm text-slate-600">点击文字或图片即可选中对应目标。</p>
        <div
          className="mt-3 min-h-44 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4"
          onClick={handlePreviewClick}
          dangerouslySetInnerHTML={{ __html: session?.previewHtml ?? '' }}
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
