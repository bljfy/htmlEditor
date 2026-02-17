import {
  applyEdit,
  createPreviewHtml,
  extractEditableTargets,
  type EditableTarget
} from './html-editor.js';

export interface EditorSessionState {
  html: string;
  previewHtml: string;
  targets: EditableTarget[];
  selectedTargetId: string | null;
}

function buildState(html: string, selectedTargetId: string | null): EditorSessionState {
  const targets = extractEditableTargets(html);
  const hasSelectedTarget = selectedTargetId
    ? targets.some((target) => target.id === selectedTargetId)
    : false;

  return {
    html,
    previewHtml: createPreviewHtml(html),
    targets,
    selectedTargetId: hasSelectedTarget ? selectedTargetId : null
  };
}

export function initializeEditorSession(html: string): EditorSessionState {
  return buildState(html, null);
}

export function selectTarget(
  state: EditorSessionState,
  targetId: string
): EditorSessionState {
  const found = state.targets.some((target) => target.id === targetId);
  if (!found) {
    throw new Error(`Target not found: ${targetId}`);
  }
  return buildState(state.html, targetId);
}

export function applySelectionEdit(
  state: EditorSessionState,
  nextValue: string
): EditorSessionState {
  if (!state.selectedTargetId) {
    throw new Error('No target selected');
  }

  const selectedTarget = state.targets.find(
    (target) => target.id === state.selectedTargetId
  );
  if (!selectedTarget) {
    throw new Error(`Target not found: ${state.selectedTargetId}`);
  }

  const nextHtml = applyEdit(state.html, {
    id: selectedTarget.id,
    kind: selectedTarget.kind,
    value: nextValue
  });

  return buildState(nextHtml, selectedTarget.id);
}
