import { describe, expect, it } from 'vitest';
import {
  applySelectionEdit,
  initializeEditorSession,
  selectTarget
} from '../../src/editor/mvp-controller.js';

describe('initializeEditorSession', () => {
  it('builds preview and editable targets from uploaded html', () => {
    const state = initializeEditorSession(
      '<main><h1>Title</h1><img src="/cover.png"><p>Body</p></main>'
    );

    expect(state.selectedTargetId).toBeNull();
    expect(state.targets).toEqual([
      { id: 'node-1', kind: 'text', tagName: 'h1', value: 'Title' },
      { id: 'node-2', kind: 'image', tagName: 'img', value: '/cover.png' },
      { id: 'node-3', kind: 'text', tagName: 'p', value: 'Body' }
    ]);
    expect(state.previewHtml).toContain('data-ui-editor-id="node-1"');
    expect(state.previewHtml).toContain('data-ui-editor-id="node-2"');
    expect(state.previewHtml).toContain('data-ui-editor-id="node-3"');
  });
});

describe('selectTarget', () => {
  it('sets selected target id', () => {
    const initialState = initializeEditorSession('<main><p>Hello</p></main>');

    const nextState = selectTarget(initialState, 'node-1');

    expect(nextState.selectedTargetId).toBe('node-1');
  });

  it('throws when selecting unknown target', () => {
    const initialState = initializeEditorSession('<main><p>Hello</p></main>');

    expect(() => selectTarget(initialState, 'node-2')).toThrow(
      'Target not found: node-2'
    );
  });
});

describe('applySelectionEdit', () => {
  it('updates selected text target and refreshes preview', () => {
    const initialState = initializeEditorSession('<main><p>Hello</p></main>');
    const selectedState = selectTarget(initialState, 'node-1');

    const nextState = applySelectionEdit(selectedState, 'Updated');

    expect(nextState.html).toBe('<main><p>Updated</p></main>');
    expect(nextState.selectedTargetId).toBe('node-1');
    expect(nextState.targets[0]?.value).toBe('Updated');
    expect(nextState.previewHtml).toContain('<p data-ui-editor-id="node-1">Updated</p>');
  });

  it('updates selected image target and refreshes extracted value', () => {
    const initialState = initializeEditorSession('<main><img src="/before.png"></main>');
    const selectedState = selectTarget(initialState, 'node-1');

    const nextState = applySelectionEdit(selectedState, '/after.png');

    expect(nextState.html).toBe('<main><img src="/after.png"></main>');
    expect(nextState.targets[0]?.value).toBe('/after.png');
  });

  it('throws when no target is selected', () => {
    const initialState = initializeEditorSession('<main><p>Hello</p></main>');

    expect(() => applySelectionEdit(initialState, 'Updated')).toThrow(
      'No target selected'
    );
  });
});
