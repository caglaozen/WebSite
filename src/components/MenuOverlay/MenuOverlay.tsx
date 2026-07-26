import { useEffect, useRef } from 'react';

import { MenuSection, formatPriceTl } from '../../model/Menu';

import styles from './MenuOverlay.module.css';

export interface MenuOverlayProps {
  sections: readonly MenuSection[];
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Full-screen menu, opened from the outro CTA. Stays mounted so the enter/leave
 * transition (transform/opacity only) can play; closes on Escape or the close button.
 * Its scroll container carries data-lenis-prevent so page smooth-scrolling does not
 * hijack wheel events while the menu is open.
 */
export function MenuOverlay({ sections, isOpen, onClose }: MenuOverlayProps): JSX.Element {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    closeButtonRef.current?.focus();
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`${styles.overlay} ${isOpen ? styles.open : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!isOpen}
    >
      <div className={styles.scroll} data-lenis-prevent>
        <header className={styles.header}>
          <p className={styles.eyebrow}>EMBER — Smash Burger</p>
          <h2 className={styles.title}>MENU</h2>
          <button ref={closeButtonRef} type="button" className={styles.close} onClick={onClose}>
            Close
          </button>
        </header>

        <div className={styles.sections}>
          {sections.map((section) => (
            <section key={section.id} className={styles.section} aria-label={section.title}>
              <h3 className={styles.sectionTitle}>{section.title}</h3>
              <ul className={styles.items}>
                {section.items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemRow}>
                      <span className={styles.itemName}>
                        {item.name}
                        {item.isSignature === true && <span className={styles.badge}>Signature</span>}
                      </span>
                      <span className={styles.leader} aria-hidden="true" />
                      <span className={styles.price}>{formatPriceTl(item.priceTl)}</span>
                    </div>
                    <p className={styles.description}>{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <footer className={styles.footer}>Fiyatlara KDV dahildir.</footer>
      </div>
    </div>
  );
}
