import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  campus?: boolean;
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, action, campus }) => {
  return (
    <div className={campus ? "campus-header" : "workspace-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"}>
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-[#F3F4F6] tracking-tight v-text-rise">{title}</h1>
        {subtitle && <p className="text-xs text-[#9CA3AF] mt-0.5 v-text-rise v-delay-1">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2.5 v-text-rise v-delay-2">{action}</div>}
    </div>
  );
};

export default PageHeader;
