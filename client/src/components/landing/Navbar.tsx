import React from 'react';
import { MarketingHeader, MARKETING_NAV_LINKS } from './MarketingHeader';

interface NavbarProps {
  onNavigate: (id: string) => void;
  activeSection?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, activeSection }) => {
  return (
    <MarketingHeader
      mode="cinematic"
      links={MARKETING_NAV_LINKS}
      activeSection={activeSection}
      onScrollTo={onNavigate}
      scrollThreshold={20}
      skipTargetId="main-content"
    />
  );
};
