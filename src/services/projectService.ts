import { apiClient } from './api';
import type { ApiMessageResponse, ApiResponse } from '../types/api';
import type {
  CreateProjectPayload,
  GetProjectsParams,
  PaginatedProjectsData,
  Project,
  UpdateProjectPayload,
} from '../types/project';

export const projectService = {
  async getProjects(params: GetProjectsParams = {}): Promise<PaginatedProjectsData> {
    const { page = 1, limit = 10 } = params;
    const response = await apiClient.get<ApiResponse<PaginatedProjectsData>>('/projects', {
      params: { page, limit },
    });
    return response.data.data;
  },

  async getProjectById(id: string): Promise<Project> {
    const response = await apiClient.get<ApiResponse<Project>>(`/projects/${id}`);
    return response.data.data;
  },

  async createProject(payload: CreateProjectPayload): Promise<ApiResponse<Project>> {
    const response = await apiClient.post<ApiResponse<Project>>('/projects', payload);
    return response.data;
  },

  async updateProject(id: string, payload: UpdateProjectPayload): Promise<ApiResponse<Project>> {
    const response = await apiClient.put<ApiResponse<Project>>(`/projects/${id}`, payload);
    return response.data;
  },

  async deleteProject(id: string): Promise<ApiMessageResponse> {
    const response = await apiClient.delete<ApiMessageResponse>(`/projects/${id}`);
    return response.data;
  },
};
