import { useCallback, useState } from 'react';

import { AmbientBackdrop } from './components/AmbientBackdrop/AmbientBackdrop';
import { HeroSection } from './components/HeroSection/HeroSection';
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { MenuOverlay } from './components/MenuOverlay/MenuOverlay';
import { OutroSection } from './components/OutroSection/OutroSection';
import { ScrollScene } from './components/ScrollScene/ScrollScene';
import { TemperatureGauge } from './components/TemperatureGauge/TemperatureGauge';
import { MENU } from './config/menu';
import { SCENES } from './config/scenes';
import { useLenis } from './hooks/useLenis';

/**
 * Page composition: loading screen over everything until the hero scene is ready, then
 * hero (assembled burger) → deconstruction with spec overlays → outro, with ambient
 * embers/grain, the scroll-driven temperature gauge, and the menu overlay on top.
 */
export function App(): JSX.Element {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [heroLoadProgress, setHeroLoadProgress] = useState(0);
  const isExperienceReady = heroLoadProgress >= 1;

  useLenis();

  const handleHeroLoadProgress = useCallback((progress: number) => setHeroLoadProgress(progress), []);

  return (
    <main>
      <HeroSection playIntro={isExperienceReady} onLoadProgress={handleHeroLoadProgress} />
      <ScrollScene config={SCENES.deconstruct} />
      <OutroSection onShowMenu={() => setIsMenuOpen(true)} />
      <AmbientBackdrop />
      <TemperatureGauge />
      <MenuOverlay sections={MENU} isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <LoadingScreen progress={heroLoadProgress} isDone={isExperienceReady} />
    </main>
  );
}
