import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  FolderGit2,
  Layers,
  Plus,
  Rocket,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { getApiErrorMessage } from '../services/api';
import { ProjectsTable } from '../components/projects/ProjectsTable';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { useToast } from '../components/common/ToastContext';
import type { Project } from '../types/project';

export const DashboardPage: React.FC = () => {
  const { showToast } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [totalProjects, setTotalProjects] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getProjects({ page: 1, limit: 100 });
      setProjects(data.projects ?? []);
      setTotalProjects(data.pagination?.total ?? 0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard projects.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeCount =
    totalProjects === null
      ? null
      : projects.filter((p) => p.status?.toLowerCase() === 'active').length;

  const recentProjects = projects.slice(0, 5);

  const handleFormSuccess = (saved: Project, mode: 'create' | 'edit') => {
    showToast({
      type: 'success',
      title: mode === 'create' ? 'Project created' : 'Project updated',
      message: `${saved.name} has been ${mode === 'create' ? 'created' : 'updated'}.`,
    });
    fetchDashboardData();
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(deletingProject.id);
      showToast({
        type: 'success',
        title: 'Project deleted',
        message: `${deletingProject.name} has been removed.`,
      });
      setDeletingProject(null);
      fetchDashboardData();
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

  return (
    <div className="space-y-6">
      {/* Page Header Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#64748B]">
            Overview of your DevDeploy workspace and recent projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4F46E5]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {/* Overview Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace metrics">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Total Projects
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#6366F1]">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#111827]">
            {loading ? '—' : totalProjects ?? '—'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Registered in workspace</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Active Projects
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-[#16A34A]">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#111827]">
            {loading ? '—' : activeCount ?? '—'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Currently active status</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Total Environments
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#111827]">—</p>
          <p className="mt-1 text-xs text-[#64748B]">Coming soon</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Total Deployments
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <Rocket className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-[#111827]">—</p>
          <p className="mt-1 text-xs text-[#64748B]">Coming soon</p>
        </div>
      </section>

      {/* Recent Projects */}
      <section className="space-y-3" aria-label="Recent projects">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">Recent Projects</h2>
            <p className="text-xs text-[#64748B]">
              Latest projects fetched from the DevDeploy API.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#6366F1] hover:text-[#4F46E5]"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && <TableSkeleton rows={4} columns={6} />}

        {!loading && error && (
          <ErrorState
            title="Could not load recent projects"
            message={error}
            onRetry={fetchDashboardData}
          />
        )}

        {!loading && !error && recentProjects.length === 0 && (
          <EmptyState
            icon={FolderGit2}
            title="No projects yet"
            description="Create your first project to start organizing repositories and preparing deployments."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
              >
                <Plus className="h-4 w-4" />
                Create Project
              </button>
            }
          />
        )}

        {!loading && !error && recentProjects.length > 0 && (
          <ProjectsTable
            projects={recentProjects}
            showDescription={false}
            onEdit={(proj) => {
              setEditingProject(proj);
              setFormOpen(true);
            }}
            onDelete={(proj) => setDeletingProject(proj)}
          />
        )}
      </section>

      <ProjectFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
        project={editingProject}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        confirmLabel="Delete Project"
        isLoading={deleting}
        message={
          <>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-[#111827]">{deletingProject?.name}</span>?
            This action cannot be undone.
          </>
        }
      />
    </div>
  );
};
