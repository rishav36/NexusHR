import api from './api';

export const recruitmentService = {
  createJob: (data) => api.post('/recruitment/jobs', data),
  getJobs: (params) => api.get('/recruitment/jobs', { params }),
  getJob: (id) => api.get(`/recruitment/jobs/${id}`),
  updateJob: (id, data) => api.put(`/recruitment/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/recruitment/jobs/${id}`),
  submitApplication: (formData) => api.post('/recruitment/apply', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getApplications: (jobId) => api.get(`/recruitment/applications/${jobId}`),
  getApplication: (appId) => api.get(`/recruitment/applications/${appId}`),
  screenResume: (appId) => api.post(`/recruitment/screen/${appId}`),
  batchScreenResumes: (jobId) => api.post(`/recruitment/batch-screen/${jobId}`),
  getAIEvaluation: (appId) => api.get(`/recruitment/ai-evaluation/${appId}`),
  updateApplicationStatus: (appId, data) => api.put(`/recruitment/applications/${appId}/status`, data),
};

export default recruitmentService;
