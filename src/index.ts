export function startEditor(): string {
  return 'ui-editor bootstrap ready';
}

export {
  applyEdit,
  createPreviewHtml,
  extractEditableTargets
} from './editor/html-editor.js';
export {
  applySelectionEdit,
  initializeEditorSession,
  selectTarget
} from './editor/mvp-controller.js';

if (process.env.NODE_ENV !== 'test') {
  console.log(startEditor());
}
