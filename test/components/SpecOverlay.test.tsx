import { render, screen } from '@testing-library/react';
import { createRef } from 'react';

import { SpecOverlay } from '../../src/components/SpecOverlay/SpecOverlay';
import { OverlaySpec } from '../../src/model/SceneConfig';

const SPEC: OverlaySpec = {
  id: 'patty-weight',
  value: '120g',
  label: 'fresh ground daily',
  start: 0.55,
  end: 0.75,
  align: 'left',
};

describe('SpecOverlay', () => {
  test('renders the value and the label', () => {
    render(<SpecOverlay spec={SPEC} isStatic={false} />);

    expect(screen.getByText('120g')).toBeInTheDocument();
    expect(screen.getByText('fresh ground daily')).toBeInTheDocument();
  });

  test('marks the value element so the scene timeline can drive counters', () => {
    render(<SpecOverlay spec={SPEC} isStatic={false} />);

    expect(screen.getByText('120g')).toHaveAttribute('data-overlay-value');
  });

  test('is hidden by default so the timeline controls its entrance', () => {
    const ref = createRef<HTMLDivElement>();

    render(<SpecOverlay ref={ref} spec={SPEC} isStatic={false} />);

    expect(ref.current).not.toBeNull();
    expect(ref.current!.className).toContain('animated');
  });

  test('is statically visible in the reduced-motion fallback', () => {
    const ref = createRef<HTMLDivElement>();

    render(<SpecOverlay ref={ref} spec={SPEC} isStatic={true} />);

    expect(ref.current!.className).toContain('static');
    expect(ref.current!.className).not.toContain('animated');
  });
});
