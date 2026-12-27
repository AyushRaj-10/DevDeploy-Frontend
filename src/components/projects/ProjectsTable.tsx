import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Eye, GitBranch, Pencil, Trash2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatRepoDisplay, isValidUrl } from '../../utils/formatters';
import type { Project } from '../../types/project';

interface ProjectsTableProps {
  projects: Project[];
  showDescription?: boolean;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

export const ProjectsTable: React.FC<ProjectsTableProps> = ({
  projects,
  showDescription = true,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-[#64748B]">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Project Name
              </th>
              {showDescription && (
                <th scope="col" className="px-5 py-3.5">
                  Description
                </th>
              )}
              <th scope="col" className="px-5 py-3.5">
                Repository
              </th>
              <th scope="col" className="px-5 py-3.5">
                Default Branch
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5">
                Created
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {projects.map((project) => {
              const hasValidRepo = Boolean(project.repository_url && isValidUrl(project.repository_url));
              return (
                <tr
                  key={project.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-[#111827]">
                    <Link
                      to={`/projects/${project.id}`}
                      className="hover:text-[#6366F1] transition-colors"
                    >
                      {project.name}
                    </Link>
                  </td>

                  {showDescription && (
                    <td className="max-w-xs px-5 py-4 text-[#64748B]">
                      <p className="truncate" title={project.description || ''}>
                        {project.description || '—'}
                      </p>
                    </td>
                  )}

                  <td className="whitespace-nowrap px-5 py-4 text-[#64748B]">
                    {hasValidRepo ? (
                      <a
                        href={project.repository_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-[220px] items-center gap-1.5 truncate text-slate-600 hover:text-[#6366F1] transition-colors"
                        title={project.repository_url}
                      >
                        <span className="truncate">
                          {formatRepoDisplay(project.repository_url)}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span>{project.repository_url || '—'}</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700">
                      <GitBranch className="h-3 w-3 text-slate-400" />
                      {project.default_branch || 'main'}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={project.status} />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#64748B]">
                    {formatDate(project.created_at)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Link
                        to={`/projects/${project.id}`}
                        className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#6366F1]"
                        title="View project details"
                        aria-label={`View ${project.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(project)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#111827]"
                          title="Edit project"
                          aria-label={`Edit ${project.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(project)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-[#EF4444]"
                          title="Delete project"
                          aria-label={`Delete ${project.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
