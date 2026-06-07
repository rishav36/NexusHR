import api from './api';

export const performanceService = {
  createReview: (data) => api.post('/performance', data),
  getMyReviews: () => api.get('/performance/my'),
  getEmployeeReviews: (id) => api.get(`/performance/employee/${id}/reviews`),
  updateReview: (id, data) => api.put(`/performance/reviews/${id}`, data),
  getPerformanceStats: () => api.get('/performance/stats'),
  getAllReviews: (params) => api.get('/performance/reviews', { params }),
};

export default performanceService;
