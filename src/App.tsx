import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { ToastProvider } from './components/common/ToastContext';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailsPage />} />
            <Route
              path="/environments"
              element={
                <ComingSoonPage
                  title="Environment Management"
                  description="Configure staging, preview, and production environments with scoped variables in an upcoming release."
                />
              }
            />
            <Route
              path="/deployments"
              element={
                <ComingSoonPage
                  title="Deployments"
                  description="Trigger builds, inspect live deployment logs, and manage release rollbacks in an upcoming release."
                />
              }
            />
            <Route
              path="/monitoring"
              element={
                <ComingSoonPage
                  title="Monitoring & Telemetry"
                  description="Real-time service health checks, resource metrics, and uptime alerts will be available soon."
                />
              }
            />
            <Route
              path="/settings"
              element={
                <ComingSoonPage
                  title="Workspace Settings"
                  description="Manage workspace preferences, API tokens, and team configuration in a future milestone."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
};

export default App;
