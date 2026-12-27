import type { PaginationMeta } from './api';

export type ProjectStatus = 'active' | 'inactive' | 'archived' | string;

export interface Project {
  id: string;
  name: string;
  description: string;
  repository_url: string;
  default_branch: string;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface PaginatedProjectsData {
  projects: Project[];
  pagination: PaginationMeta;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  repository_url?: string;
  default_branch?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  repository_url?: string;
  default_branch?: string;
  status?: ProjectStatus;
}

export interface GetProjectsParams {
  page?: number;
  limit?: number;
}
