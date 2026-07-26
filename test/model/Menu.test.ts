import { formatPriceTl, MenuSection, validateMenu } from '../../src/model/Menu';

function buildSection(overrides: Partial<MenuSection> = {}): MenuSection {
  return {
    id: 'burgers',
    title: 'Burgers',
    items: [{ id: 'single', name: 'EMBER SINGLE', description: 'köfte, cheddar', priceTl: 320 }],
    ...overrides,
  };
}

describe('formatPriceTl', () => {
  test('prefixes the lira sign', () => {
    expect(formatPriceTl(420)).toBe('₺420');
  });
});

describe('validateMenu', () => {
  test('accepts a well-formed menu', () => {
    expect(() => validateMenu([buildSection()])).not.toThrow();
  });

  test('rejects an empty section', () => {
    expect(() => validateMenu([buildSection({ items: [] })])).toThrow('must contain at least one item');
  });

  test('rejects a non-positive price', () => {
    const section = buildSection({
      items: [{ id: 'free', name: 'FREE BURGER', description: 'x', priceTl: 0 }],
    });

    expect(() => validateMenu([section])).toThrow('priceTl must be positive');
  });

  test('rejects an empty item name', () => {
    const section = buildSection({
      items: [{ id: 'anon', name: '  ', description: 'x', priceTl: 100 }],
    });

    expect(() => validateMenu([section])).toThrow('name must not be empty');
  });
});
