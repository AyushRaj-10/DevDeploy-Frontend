import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { projectService } from '../../services/projectService';
import { getApiErrorMessage } from '../../services/api';
import { isValidUrl } from '../../utils/formatters';
import type { Project, ProjectStatus } from '../../types/project';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (project: Project, mode: 'create' | 'edit') => void;
  project?: Project | null;
}

interface FormErrors {
  name?: string;
  description?: string;
  repository_url?: string;
  default_branch?: string;
}

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_BRANCH_LENGTH = 100;

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  project,
}) => {
  const isEdit = Boolean(project);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (project) {
      setName(project.name || '');
      setDescription(project.description || '');
      setRepositoryUrl(project.repository_url || '');
      setDefaultBranch(project.default_branch || 'main');
      setStatus(project.status || 'active');
    } else {
      setName('');
      setDescription('');
      setRepositoryUrl('');
      setDefaultBranch('main');
      setStatus('active');
    }
    setErrors({});
    setApiError(null);
  }, [isOpen, project]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedRepo = repositoryUrl.trim();
    const trimmedBranch = defaultBranch.trim();

    if (!trimmedName) {
      nextErrors.name = 'Project name is required.';
    } else if (trimmedName.length > MAX_NAME_LENGTH) {
      nextErrors.name = `Project name must be ${MAX_NAME_LENGTH} characters or fewer.`;
    }

    if (trimmedDesc.length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
    }

    if (trimmedRepo && !isValidUrl(trimmedRepo)) {
      nextErrors.repository_url = 'Enter a valid HTTP or HTTPS repository URL.';
    }

    if (trimmedBranch.length > MAX_BRANCH_LENGTH) {
      nextErrors.default_branch = `Default branch must be ${MAX_BRANCH_LENGTH} characters or fewer.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setApiError(null);

    if (!validate()) return;

    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedRepo = repositoryUrl.trim();
    const trimmedBranch = defaultBranch.trim() || 'main';

    setSubmitting(true);
    try {
      if (isEdit && project) {
        const res = await projectService.updateProject(project.id, {
          name: trimmedName,
          description: trimmedDesc,
          repository_url: trimmedRepo,
          default_branch: trimmedBranch,
          status,
        });
        onSuccess(res.data, 'edit');
      } else {
        const res = await projectService.createProject({
          name: trimmedName,
          description: trimmedDesc || undefined,
          repository_url: trimmedRepo || undefined,
          default_branch: trimmedBranch,
        });
        onSuccess(res.data, 'create');
      }
      onClose();
    } catch (err) {
      setApiError(
        getApiErrorMessage(
          err,
          isEdit ? 'Failed to update project.' : 'Failed to create project.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Project' : 'Create Project'}
      description={
        isEdit
          ? 'Update your project configuration and repository settings.'
          : 'Register a new project in DevDeploy to manage its repository and deployments.'
      }
      disableClose={submitting}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {apiError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#EF4444]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="project-name"
            className="block text-sm font-medium text-[#111827]"
          >
            Project Name <span className="text-[#EF4444]">*</span>
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            disabled={submitting}
            maxLength={MAX_NAME_LENGTH + 10}
            placeholder="e.g. billing-api"
            className={`mt-1.5 block w-full rounded-lg border px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-100'
                : 'border-slate-200 focus:border-[#6366F1] focus:ring-indigo-100'
            } disabled:bg-slate-50 disabled:text-slate-500`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="project-description"
            className="block text-sm font-medium text-[#111827]"
          >
            Description
          </label>
          <textarea
            id="project-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            disabled={submitting}
            placeholder="Brief summary of what this project does..."
            className={`mt-1.5 block w-full rounded-lg border px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-100'
                : 'border-slate-200 focus:border-[#6366F1] focus:ring-indigo-100'
            } disabled:bg-slate-50 disabled:text-slate-500`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.description}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="project-repo"
            className="block text-sm font-medium text-[#111827]"
          >
            Repository URL
          </label>
          <input
            id="project-repo"
            type="url"
            value={repositoryUrl}
            onChange={(e) => {
              setRepositoryUrl(e.target.value);
              if (errors.repository_url) {
                setErrors((prev) => ({ ...prev, repository_url: undefined }));
              }
            }}
            disabled={submitting}
            placeholder="https://github.com/org/repository"
            className={`mt-1.5 block w-full rounded-lg border px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.repository_url
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-100'
                : 'border-slate-200 focus:border-[#6366F1] focus:ring-indigo-100'
            } disabled:bg-slate-50 disabled:text-slate-500`}
          />
          {errors.repository_url && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.repository_url}</p>
          )}
        </div>

        <div className={`grid gap-4 ${isEdit ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
          <div>
            <label
              htmlFor="project-branch"
              className="block text-sm font-medium text-[#111827]"
            >
              Default Branch
            </label>
            <input
              id="project-branch"
              type="text"
              value={defaultBranch}
              onChange={(e) => {
                setDefaultBranch(e.target.value);
                if (errors.default_branch) {
                  setErrors((prev) => ({ ...prev, default_branch: undefined }));
                }
              }}
              disabled={submitting}
              placeholder="main"
              className={`mt-1.5 block w-full rounded-lg border px-3 py-2 font-mono text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.default_branch
                  ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-100'
                  : 'border-slate-200 focus:border-[#6366F1] focus:ring-indigo-100'
              } disabled:bg-slate-50 disabled:text-slate-500`}
            />
            {errors.default_branch && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.default_branch}</p>
            )}
          </div>

          {isEdit && (
            <div>
              <label
                htmlFor="project-status"
                className="block text-sm font-medium text-[#111827]"
              >
                Status
              </label>
              <select
                id="project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                disabled={submitting}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
