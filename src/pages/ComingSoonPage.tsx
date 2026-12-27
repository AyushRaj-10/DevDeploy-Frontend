import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';

interface ComingSoonPageProps {
  title: string;
  description: string;
}

export const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
  title,
  description,
}) => {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#6366F1]">
        <Clock className="h-6 w-6" />
      </div>
      <span className="mt-4 rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-[#64748B]">
        Coming Soon
      </span>
      <h2 className="mt-3 text-lg font-semibold text-[#111827]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{description}</p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
        >
          Manage Projects
        </Link>
      </div>
    </div>
  );
};
