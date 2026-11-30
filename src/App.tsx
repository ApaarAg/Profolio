import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MotionConfig } from 'motion/react';
import { ScrollProgressRail } from './components/ui/MotionPrimitives';
import { EditorialCursor } from './components/ui/EditorialCursor';
import { ScrollDepthOrb, ScrollKineticRibbon } from './components/ui/ScrollEffects';
import { ResearchSection } from './components/ResearchSection';
import { VenturesSection } from './components/VenturesSection';
import { ProcessSection } from './components/ProcessSection';
import { FlagshipProjectsSection } from './components/FlagshipProjectsSection';
import { CvSection } from './components/CvSection';
import { ContactAndAiSection } from './components/ContactAndAiSection';
import { PortfolioDialogs } from './components/PortfolioDialogs';
import { initHeroAndScrollEnhancements } from './heroEnhancer';
import { usePortfolioChat } from './utils/usePortfolioChat';
import type { LightboxItem } from './data/projects';

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxItem | null>(null);
  const { messages, inFlight, sendQuery, clearChat } = usePortfolioChat();

  const [mountedTargets, setMountedTargets] = useState<{
    scrollRibbon: HTMLElement | null;
    research: HTMLElement | null;
    ventures: HTMLElement | null;
    process: HTMLElement | null;
    projects: HTMLElement | null;
    cv: HTMLElement | null;
    contact: HTMLElement | null;
  }>({
    scrollRibbon: null,
    research: null,
    ventures: null,
    process: null,
    projects: null,
    cv: null,
    contact: null,
  });

  useEffect(() => {
    setMountedTargets({
      scrollRibbon: document.getElementById('scrollRibbon'),
      research: document.getElementById('research'),
      ventures: document.getElementById('ventures'),
      process: document.getElementById('process'),
      projects: document.getElementById('projects'),
      cv: document.getElementById('cv'),
      contact: document.getElementById('contact'),
    });

    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-open-contact]')) {
        e.preventDefault();
        setContactOpen(true);
      } else if (target && target.closest('[data-open-ai]')) {
        e.preventDefault();
        setAiOpen(true);
      }
    };
    document.addEventListener('click', handleDocClick);

    const stopHero = initHeroAndScrollEnhancements();

    return () => {
      document.removeEventListener('click', handleDocClick);
      stopHero();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressRail />
      <EditorialCursor />
      <ScrollDepthOrb />

      {mountedTargets.scrollRibbon &&
        createPortal(<ScrollKineticRibbon />, mountedTargets.scrollRibbon)}

      {mountedTargets.research &&
        createPortal(<ResearchSection />, mountedTargets.research)}

      {mountedTargets.ventures &&
        createPortal(<VenturesSection />, mountedTargets.ventures)}

      {mountedTargets.process &&
        createPortal(<ProcessSection />, mountedTargets.process)}

      {mountedTargets.projects &&
        createPortal(
          <FlagshipProjectsSection
            onOpenLightbox={(item) => setLightboxItem(item)}
          />,
          mountedTargets.projects
        )}

      {mountedTargets.cv && createPortal(<CvSection />, mountedTargets.cv)}

      {mountedTargets.contact &&
        createPortal(
          <ContactAndAiSection
            messages={messages}
            inFlight={inFlight}
            onSendAi={sendQuery}
            onClearAi={clearChat}
            onOpenAiModal={() => setAiOpen(true)}
          />,
          mountedTargets.contact
        )}

      <PortfolioDialogs
        contactOpen={contactOpen}
        onContactOpenChange={setContactOpen}
        aiOpen={aiOpen}
        onAiOpenChange={setAiOpen}
        messages={messages}
        inFlight={inFlight}
        onSendAi={sendQuery}
        onClearAi={clearChat}
        lightboxItem={lightboxItem}
        onCloseLightbox={() => setLightboxItem(null)}
      />
    </MotionConfig>
  );
}
