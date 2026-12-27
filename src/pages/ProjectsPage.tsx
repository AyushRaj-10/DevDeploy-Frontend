import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FolderGit2, Plus, RefreshCw, Search } from 'lucide-react';
import { projectService } from '../services/projectService';
import { getApiErrorMessage } from '../services/api';
import { ProjectsTable } from '../components/projects/ProjectsTable';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { Pagination } from '../components/projects/Pagination';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { useToast } from '../components/common/ToastContext';
import type { PaginationMeta } from '../types/api';
import type { Project } from '../types/project';

const PAGE_LIMIT = 10;

export const ProjectsPage: React.FC = () => {
  const { showToast } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    total_pages: 0,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(
    async (page: number, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const data = await projectService.getProjects({ page, limit: PAGE_LIMIT });
        setProjects(data.projects ?? []);
        if (data.pagination) {
          setPagination(data.pagination);
        }
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to fetch projects.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchProjects(currentPage);
  }, [currentPage, fetchProjects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter((project) =>
      project.name.toLowerCase().includes(query)
    );
  }, [projects, searchQuery]);

  const handleFormSuccess = (saved: Project, mode: 'create' | 'edit') => {
    showToast({
      type: 'success',
      title: mode === 'create' ? 'Project created' : 'Project updated',
      message: `${saved.name} has been ${mode === 'create' ? 'created' : 'updated'}.`,
    });
    if (mode === 'create' && currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchProjects(currentPage, true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(deletingProject.id);
      showToast({
        type: 'success',
        title: 'Project deleted',
        message: `${deletingProject.name} has been deleted.`,
      });
      const deletedName = deletingProject.name;
      setDeletingProject(null);

      // If deleting the last item on a page > 1, step back one page
      if (projects.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchProjects(currentPage, true);
      }
      void deletedName;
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
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by name..."
            aria-label="Search projects by name"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchProjects(currentPage, true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4F46E5]"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Content */}
      {loading && <TableSkeleton rows={6} columns={7} />}

      {!loading && error && (
        <ErrorState
          title="Unable to load projects"
          message={error}
          onRetry={() => fetchProjects(currentPage)}
        />
      )}

      {!loading && !error && projects.length === 0 && (
        <EmptyState
          icon={FolderGit2}
          title="No projects found"
          description="Get started by creating your first project in DevDeploy."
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

      {!loading && !error && projects.length > 0 && filteredProjects.length === 0 && (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description={`No projects on this page match "${searchQuery}".`}
          action={
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-slate-50"
            >
              Clear Search
            </button>
          }
        />
      )}

      {!loading && !error && filteredProjects.length > 0 && (
        <>
          <ProjectsTable
            projects={filteredProjects}
            showDescription
            onEdit={(proj) => {
              setEditingProject(proj);
              setFormOpen(true);
            }}
            onDelete={(proj) => setDeletingProject(proj)}
          />
          <Pagination
            pagination={pagination}
            onPageChange={(page) => setCurrentPage(page)}
            disabled={refreshing}
          />
        </>
      )}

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
            All associated project metadata will be permanently removed.
          </>
        }
      />
    </div>
  );
};
