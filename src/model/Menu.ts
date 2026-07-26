/**
 * Typed models for the restaurant menu. Menu content is data (src/config/menu.ts),
 * never hard-coded in components.
 */

export interface MenuItem {
  /** Stable identifier, also used as the React key. */
  id: string;
  /** Display name, e.g. "EMBER DOUBLE". */
  name: string;
  /** Short ingredient/flavor line shown under the name. */
  description: string;
  /** Price in Turkish lira. */
  priceTl: number;
  /** Marks the house specialty, rendered with an accent badge. */
  isSignature?: boolean;
}

export interface MenuSection {
  /** Stable identifier, also used as the React key. */
  id: string;
  /** Section heading, e.g. "Burgers". */
  title: string;
  items: MenuItem[];
}

/**
 * Formats a TL price for display.
 *
 * :param priceTl: Price in Turkish lira.
 * :return: Display string, e.g. "₺420".
 */
export function formatPriceTl(priceTl: number): string {
  return `₺${priceTl}`;
}

/**
 * Validates menu content; throws with a descriptive message on violation.
 *
 * :param sections: Menu sections to validate.
 */
export function validateMenu(sections: readonly MenuSection[]): void {
  for (const section of sections) {
    if (section.items.length === 0) {
      throw new Error(`Menu section "${section.id}": must contain at least one item.`);
    }

    for (const item of section.items) {
      if (item.priceTl <= 0) {
        throw new Error(`Menu item "${item.id}": priceTl must be positive.`);
      }
      if (item.name.trim() === '') {
        throw new Error(`Menu item "${item.id}": name must not be empty.`);
      }
    }
  }
}
