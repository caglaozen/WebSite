import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { MenuOverlay } from '../../src/components/MenuOverlay/MenuOverlay';
import { MenuSection } from '../../src/model/Menu';

const SECTIONS: MenuSection[] = [
  {
    id: 'burgers',
    title: 'Burgers',
    items: [
      {
        id: 'ember-double',
        name: 'EMBER DOUBLE',
        description: '2×120g dana smash köfte',
        priceTl: 420,
        isSignature: true,
      },
    ],
  },
];

describe('MenuOverlay', () => {
  test('renders section, item, description, formatted price, and signature badge when open', () => {
    render(<MenuOverlay sections={SECTIONS} isOpen={true} onClose={() => undefined} />);

    expect(screen.getByText('Burgers')).toBeInTheDocument();
    expect(screen.getByText('EMBER DOUBLE')).toBeInTheDocument();
    expect(screen.getByText('2×120g dana smash köfte')).toBeInTheDocument();
    expect(screen.getByText('₺420')).toBeInTheDocument();
    expect(screen.getByText('Signature')).toBeInTheDocument();
  });

  test('is hidden from assistive tech when closed', () => {
    render(<MenuOverlay sections={SECTIONS} isOpen={false} onClose={() => undefined} />);

    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute('aria-hidden', 'true');
  });

  test('calls onClose exactly once when the close button is clicked', () => {
    const onClose = vi.fn();

    render(<MenuOverlay sections={SECTIONS} isOpen={true} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('calls onClose when Escape is pressed while open', () => {
    const onClose = vi.fn();

    render(<MenuOverlay sections={SECTIONS} isOpen={true} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('does not listen for Escape while closed', () => {
    const onClose = vi.fn();

    render(<MenuOverlay sections={SECTIONS} isOpen={false} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  test('locks body scroll while open and releases it on close', () => {
    const { rerender } = render(<MenuOverlay sections={SECTIONS} isOpen={true} onClose={() => undefined} />);

    expect(document.body.style.overflow).toBe('hidden');

    rerender(<MenuOverlay sections={SECTIONS} isOpen={false} onClose={() => undefined} />);

    expect(document.body.style.overflow).toBe('');
  });
});
