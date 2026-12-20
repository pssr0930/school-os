import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CinematicNavbar } from '../components/cinematic/CinematicNavbar';
import { CinematicHero } from '../components/cinematic/CinematicHero';
import { BrandStatementSection } from '../components/cinematic/BrandStatementSection';
import { EcosystemSection } from '../components/cinematic/EcosystemSection';
import { WalkthroughSection } from '../components/cinematic/WalkthroughSection';
import { BentoShowcaseSection } from '../components/cinematic/BentoShowcaseSection';
import { InterfaceShowcaseSection } from '../components/cinematic/InterfaceShowcaseSection';
import { StakeholderSection } from '../components/cinematic/StakeholderSection';
import { TrustSecuritySection } from '../components/cinematic/TrustSecuritySection';
import {
  PricingQuoteSection,
  type QuoteScopeSelection
} from '../components/cinematic/PricingQuoteSection';
import { ContactDemoSection } from '../components/cinematic/ContactDemoSection';
import { CinematicFooter } from '../components/cinematic/CinematicFooter';
import { CINEMATIC_NAV_LINKS } from '../data/cinematicContent';

export const SaasLandingPage: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [quoteSelection, setQuoteSelection] = useState<QuoteScopeSelection | null>(null);

  useEffect(() => {
    let raf = 0;
    const sectionIds = CINEMATIC_NAV_LINKS.map((item) => item.id);

    const updateActive = () => {
      raf = 0;
      const anchor = window.innerHeight * 0.35;
      let next = '';
      let bestTop = -Infinity;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= anchor && top > bestTop) {
          bestTop = top;
          next = id;
        }
      }
      setActiveSection(next);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateActive);
    };

    raf = requestAnimationFrame(updateActive);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleRequestQuote = (selection: QuoteScopeSelection) => {
    setQuoteSelection(selection);
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F5F3EF] font-sans antialiased selection:bg-[#FFB547] selection:text-[#09090B]">
      <CinematicNavbar activeSection={activeSection} onNavigate={scrollToSection} />

      <main id="main-content">
        <CinematicHero
          onBookDemo={() => scrollToSection('contact')}
          onExplore={() => scrollToSection('overview')}
        />
        <BrandStatementSection />
        <EcosystemSection />
        <WalkthroughSection />
        <BentoShowcaseSection />
        <InterfaceShowcaseSection />
        <StakeholderSection />
        <TrustSecuritySection />
        <PricingQuoteSection onRequestQuote={handleRequestQuote} />
        <ContactDemoSection quoteSelection={quoteSelection} />
      </main>

      <CinematicFooter onNavigate={scrollToSection} />
    </div>
  );
};

export default SaasLandingPage;
