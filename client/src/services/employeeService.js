import api from './api';

export const employeeService = {
  getEmployees: (params) => api.get('/employees', { params }),
  getEmployee: (id) => api.get(`/employees/${id}`),
  createEmployee: (data) => api.post('/employees', data),
  updateEmployee: (id, data) => api.put(`/employees/${id}`, data),
  deleteEmployee: (id) => api.delete(`/employees/${id}`),
  getEmployeeStats: () => api.get('/employees/stats'),
  getEmployeesByDepartment: (dept) => api.get(`/employees/department/${dept}`),
};

export default employeeService;
