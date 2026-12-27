import React from 'react';
import type { ProjectStatus } from '../../types/project';

interface StatusBadgeProps {
  status: ProjectStatus;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  active: {
    bg: 'bg-green-50 border-green-200',
    text: 'text-[#16A34A]',
    dot: 'bg-[#16A34A]',
    label: 'Active',
  },
  inactive: {
    bg: 'bg-amber-50 border-amber-200',
    text: 'text-[#D97706]',
    dot: 'bg-[#F59E0B]',
    label: 'Inactive',
  },
  archived: {
    bg: 'bg-slate-100 border-slate-200',
    text: 'text-[#64748B]',
    dot: 'bg-[#64748B]',
    label: 'Archived',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = (status || 'active').toLowerCase();
  const style = STATUS_STYLES[normalized] ?? {
    bg: 'bg-slate-100 border-slate-200',
    text: 'text-[#64748B]',
    dot: 'bg-[#64748B]',
    label: status || 'Unknown',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
};
