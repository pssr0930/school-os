import React from 'react';
import { MarketingHeader, MARKETING_NAV_LINKS } from '../components/landing/MarketingHeader';

interface CleanHeaderProps {
  activeSection: string;
  onScrollTo: (id: string) => void;
}

export const CleanHeader: React.FC<CleanHeaderProps> = ({ activeSection, onScrollTo }) => {
  return (
    <MarketingHeader
      mode="clean"
      links={MARKETING_NAV_LINKS}
      activeSection={activeSection}
      onScrollTo={onScrollTo}
      scrollThreshold={20}
      skipTargetId="overview-main"
    />
  );
};
