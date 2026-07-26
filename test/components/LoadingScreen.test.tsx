import { render, screen } from '@testing-library/react';

import { LoadingScreen } from '../../src/components/LoadingScreen/LoadingScreen';

describe('LoadingScreen', () => {
  test('shows the rounded percentage of real progress', () => {
    render(<LoadingScreen progress={0.472} isDone={false} />);

    expect(screen.getByRole('status')).toHaveTextContent('Searing… 47%');
  });

  test('caps the displayed percentage at 100', () => {
    render(<LoadingScreen progress={1.2} isDone={false} />);

    expect(screen.getByRole('status')).toHaveTextContent('Searing… 100%');
  });

  test('is hidden from assistive tech once done', () => {
    const { container } = render(<LoadingScreen progress={1} isDone={true} />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild!.className).toContain('done');
  });
});
