import api from './api';

export const attendanceService = {
  checkIn: () => api.post('/attendance/check-in'),
  checkOut: () => api.post('/attendance/check-out'),
  getMyAttendance: (params) => api.get('/attendance/my', { params }),
  getEmployeeAttendance: (id, params) => api.get(`/attendance/employee/${id}`, { params }),
  getAttendanceReport: (params) => api.get('/attendance/report', { params }),
  getTeamAttendance: (params) => api.get('/attendance/team', { params }),
};

export default attendanceService;
