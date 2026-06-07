import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Grid, Chip, CircularProgress 
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import attendanceService from '../../services/attendanceService';
import { useAuth } from '../../context/AuthContext';

const AttendanceTracker = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const { data } = await attendanceService.getMyAttendance({ limit: 30 });
      setLogs(data.data || []);
      
      // Check if there is an attendance record for today
      const today = new Date().toISOString().split('T')[0];
      const todayRecord = data.data?.find(log => log.date.startsWith(today));
      setTodayAttendance(todayRecord);
    } catch (error) {
      toast.error('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      const { data } = await attendanceService.checkIn();
      toast.success(data.message || 'Checked in successfully!');
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      const { data } = await attendanceService.checkOut();
      toast.success(data.message || 'Checked out successfully!');
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const columns = [
    { 
      field: 'date', 
      headerName: 'Date', 
      width: 150,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'checkInTime', 
      headerName: 'Check In', 
      width: 150,
      renderCell: (params) => formatTime(params.value)
    },
    { 
      field: 'checkOutTime', 
      headerName: 'Check Out', 
      width: 150,
      renderCell: (params) => formatTime(params.value)
    },
    { 
      field: 'workHours', 
      headerName: 'Work Hours', 
      width: 130,
      renderCell: (params) => params.value ? `${params.value.toFixed(2)} hrs` : '-'
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      flex: 1,
      renderCell: (params) => {
        let color = 'default';
        if (params.value === 'present') color = 'success';
        if (params.value === 'late') color = 'warning';
        if (params.value === 'absent') color = 'error';
        if (params.value === 'half_day') color = 'info';
        return <Chip label={params.value.replace('_', ' ')} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(16, 185, 129, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#3b82f6', color: 'white', display: 'flex' }}>
            <EventAvailableIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Attendance Tracker
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Record your daily work hours and monitor attendance logs.
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', height: '100%' }}>
            <AccessTimeIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Typography>
            
            <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {!todayAttendance || !todayAttendance.checkInTime ? (
                <Button 
                  variant="contained" 
                  color="primary" 
                  size="large" 
                  startIcon={actionLoading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                  sx={{ py: 1.5, borderRadius: 2, fontSize: '1.1rem', background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                >
                  Check In Now
                </Button>
              ) : !todayAttendance.checkOutTime ? (
                <Box>
                  <Typography variant="body1" sx={{ color: '#10b981', mb: 2, fontWeight: 'bold' }}>
                    Checked In at {formatTime(todayAttendance.checkInTime)}
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="warning" 
                    size="large" 
                    startIcon={actionLoading ? <CircularProgress size={20} color="inherit" /> : <LogoutIcon />}
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                    fullWidth
                    sx={{ py: 1.5, borderRadius: 2, fontSize: '1.1rem', bgcolor: '#f59e0b', '&:hover': { bgcolor: '#d97706' } }}
                  >
                    Check Out
                  </Button>
                </Box>
              ) : (
                <Box>
                  <Typography variant="body1" sx={{ color: 'text.secondary', mb: 1 }}>
                    Check In: {formatTime(todayAttendance.checkInTime)}
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                    Check Out: {formatTime(todayAttendance.checkOutTime)}
                  </Typography>
                  <Chip 
                    label={`Work completed (${todayAttendance.workHours?.toFixed(1)} hrs)`} 
                    color="success" 
                    sx={{ fontWeight: 'bold', px: 2, py: 2.5, borderRadius: 2 }} 
                  />
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)', height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>Recent Logs</Typography>
            <Box sx={{ height: 350, width: '100%' }}>
              <DataGrid
                rows={logs}
                columns={columns}
                getRowId={(row) => row._id}
                loading={loading}
                disableRowSelectionOnClick
                sx={{
                  border: 'none',
                  '& .MuiDataGrid-cell': { borderColor: 'rgba(255,255,255,0.05)' },
                  '& .MuiDataGrid-columnHeaders': { bgcolor: 'rgba(0,0,0,0.2)', borderColor: 'rgba(255,255,255,0.05)' },
                  '& .MuiDataGrid-footerContainer': { borderColor: 'rgba(255,255,255,0.05)' }
                }}
                initialState={{
                  pagination: { paginationModel: { pageSize: 5 } },
                  sorting: { sortModel: [{ field: 'date', sort: 'desc' }] }
                }}
                pageSizeOptions={[5, 10, 25]}
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AttendanceTracker;
