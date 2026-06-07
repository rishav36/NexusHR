import api from './api';

export const aiService = {
  startInterview: (appId) => api.post(`/ai/interview/${appId}/start`),
  respondToInterview: (appId, message) => api.post(`/ai/interview/${appId}/respond`, { message }),
  evaluateInterview: (appId) => api.post(`/ai/interview/${appId}/evaluate`),
  getEmployeeInsights: (empId) => api.get(`/ai/insights/employee/${empId}`),
  getInterviewHistory: (appId) => api.get(`/ai/interview/${appId}/history`),
  getAttritionRisk: () => api.get('/ai/attrition-risk'),
};

export default aiService;
