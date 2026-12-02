import { useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Menu } from './Menu';
import type { Links } from '../content/links';

const empty: Links = { github: null, worklog: null, site: null };
function Harness({ links = empty }: { links?: Links }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={trigger} onClick={() => setOpen(true)}>
        Open
      </button>
      {open && (
        <Menu
          links={links}
          onClose={() => setOpen(false)}
          returnFocusRef={trigger}
          journeyHash="#/day/2?run=raw%2f"
          query="run=raw%2f"
        />
      )}
    </>
  );
}

describe('Menu', () => {
  it('hides null external links', () => {
    render(<Harness />);
    fireEvent.click(screen.getByText('Open'));
    expect(screen.queryByRole('link', { name: 'GitHub' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'AI_WORKLOG.md' })).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });
  it.each(['github', 'worklog'] as const)(
    'shows only populated %s links',
    (name) => {
      render(
        <Harness links={{ ...empty, [name]: `https://example.com/${name}` }} />,
      );
      fireEvent.click(screen.getByText('Open'));
      const label = name === 'github' ? 'GitHub' : 'AI_WORKLOG.md';
      expect(
        screen.getByRole('link', { name: label }).getAttribute('rel'),
      ).toBe('noopener noreferrer');
      expect(screen.getAllByRole('link')).toHaveLength(4);
    },
  );
  it('focuses the menu, closes on Escape and restores focus and scrolling', () => {
    document.body.style.overflow = 'auto';
    render(<Harness />);
    const trigger = screen.getByText('Open');
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Закрыть меню' }),
    );
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('auto');
  });
  it('keeps raw query text in menu links and the journey destination', () => {
    render(<Harness />);
    fireEvent.click(screen.getByText('Open'));
    expect(
      screen.getByRole('link', { name: 'Путь' }).getAttribute('href'),
    ).toBe('#/day/2?run=raw%2f');
    expect(
      screen.getByRole('link', { name: 'AI Workflow' }).getAttribute('href'),
    ).toBe('#/workflow?run=raw%2f');
  });
});
