import api from './api';

export const leaveService = {
  applyLeave: (data) => api.post('/leaves', data),
  getMyLeaves: () => api.get('/leaves/my'),
  getPendingLeaves: () => api.get('/leaves/pending'),
  approveRejectLeave: (id, data) => api.put(`/leaves/${id}/approve`, data),
  getLeaveStats: () => api.get('/leaves/stats'),
  getLeaveBalance: () => api.get('/leaves/balance'),
  getTeamLeaves: (params) => api.get('/leaves/team', { params }),
};

export default leaveService;
