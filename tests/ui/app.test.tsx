// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app.js';

describe('App', () => {
  it('loads html input and updates selected text', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><h1>Hello</h1><p>Body</p></main>'
      }
    });

    fireEvent.click(screen.getByRole('button', { name: '加载 HTML' }));
    fireEvent.click(screen.getByText('Hello'));

    const editInput = screen.getByLabelText('编辑内容');
    fireEvent.change(editInput, { target: { value: 'Updated title' } });
    fireEvent.click(screen.getByRole('button', { name: '应用修改' }));

    expect(screen.getByText('Updated title')).toBeInTheDocument();
  });

  it('updates selected image src value', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('HTML 输入'), {
      target: {
        value: '<main><img src="/before.png" alt="Cover"></main>'
      }
    });

    fireEvent.click(screen.getByRole('button', { name: '加载 HTML' }));
    fireEvent.click(screen.getByAltText('Cover'));

    const editInput = screen.getByLabelText('编辑内容');
    fireEvent.change(editInput, { target: { value: '/after.png' } });
    fireEvent.click(screen.getByRole('button', { name: '应用修改' }));

    expect(screen.getByAltText('Cover')).toHaveAttribute('src', '/after.png');
  });
});
