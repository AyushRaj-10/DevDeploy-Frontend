import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  GitBranch,
  Layers,
  Pencil,
  Rocket,
  Trash2,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { getApiErrorMessage } from '../services/api';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorState } from '../components/common/ErrorState';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/ToastContext';
import { formatDateTime, isValidUrl } from '../utils/formatters';
import type { Project } from '../types/project';

export const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getProjectById(id);
      setProject(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load project details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleUpdateSuccess = (updated: Project) => {
    setProject(updated);
    showToast({
      type: 'success',
      title: 'Project updated',
      message: `${updated.name} has been updated.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (!project) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(project.id);
      showToast({
        type: 'success',
        title: 'Project deleted',
        message: `${project.name} has been deleted.`,
      });
      navigate('/projects');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        message: getApiErrorMessage(err, 'Could not delete project.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-96 animate-pulse rounded bg-slate-100" />
          <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <ErrorState
          title="Could not load project"
          message={error || 'Project not found.'}
          onRetry={fetchProject}
        />
      </div>
    );
  }

  const hasValidRepo = Boolean(project.repository_url && isValidUrl(project.repository_url));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-[#EF4444] transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Project Overview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-[#111827]">{project.name}</h2>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-2 max-w-2xl text-sm text-[#64748B]">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Repository URL
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-[#111827]">
              {hasValidRepo ? (
                <a
                  href={project.repository_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 break-all text-[#6366F1] hover:underline"
                >
                  {project.repository_url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <span className="text-[#64748B]">{project.repository_url || '—'}</span>
              )}
            </dd>
          </div>

          <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Default Branch
            </dt>
            <dd className="mt-1.5 flex items-center gap-1.5 font-mono text-sm font-medium text-[#111827]">
              <GitBranch className="h-4 w-4 text-slate-400" />
              {project.default_branch || 'main'}
            </dd>
          </div>

          <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Project ID
            </dt>
            <dd className="mt-1.5 truncate font-mono text-xs text-slate-700" title={project.id}>
              {project.id}
            </dd>
          </div>

          <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#64748B]">
              <Calendar className="h-3.5 w-3.5" />
              Created At
            </dt>
            <dd className="mt-1.5 text-sm text-[#111827]">
              {formatDateTime(project.created_at)}
            </dd>
          </div>

          <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#64748B]">
              <Clock className="h-3.5 w-3.5" />
              Last Updated
            </dt>
            <dd className="mt-1.5 text-sm text-[#111827]">
              {formatDateTime(project.updated_at)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Future Modules Placeholders */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Layers className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-[#111827]">Environments</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
              Coming Soon
            </span>
          </div>
          <p className="mt-3 text-sm text-[#64748B]">
            Environment configuration (development, staging, production) and environment variables will be available in an upcoming milestone.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Rocket className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-[#111827]">Deployment History</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
              Coming Soon
            </span>
          </div>
          <p className="mt-3 text-sm text-[#64748B]">
            Automated build logs, release timelines, and rollback controls for this project will appear here once the deployment engine is connected.
          </p>
        </div>
      </section>

      <ProjectFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={handleUpdateSuccess}
        project={project}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        confirmLabel="Delete Project"
        isLoading={deleting}
        message={
          <>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-[#111827]">{project.name}</span>? This
            action cannot be undone.
          </>
        }
      />
    </div>
  );
};
