import api from './api';

export const dashboardService = {
  getAdminDashboard: () => api.get('/dashboard/admin'),
  getManagerDashboard: () => api.get('/dashboard/manager'),
  getHRDashboard: () => api.get('/dashboard/hr'),
  getEmployeeDashboard: () => api.get('/dashboard/employee'),
};

export default dashboardService;
