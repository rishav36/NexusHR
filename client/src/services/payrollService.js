import api from './api';

export const payrollService = {
  generatePayroll: (data) => api.post('/payroll', data),
  getAllPayroll: (params) => api.get('/payroll', { params }),
  getMyPayslips: () => api.get('/payroll/my'),
  getPayrollDetail: (id) => api.get(`/payroll/${id}`),
  processPayroll: (id, data) => api.put(`/payroll/${id}/process`, data),
  getPayrollStats: () => api.get('/payroll/stats'),
};

export default payrollService;
