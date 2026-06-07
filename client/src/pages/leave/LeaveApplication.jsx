import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, CircularProgress, MenuItem, Chip, Grid
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import EventNoteIcon from '@mui/icons-material/EventNote';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import leaveService from '../../services/leaveService';
import dayjs from 'dayjs';

const leaveTypes = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'earned', label: 'Earned Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
];

const LeaveApplication = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'casual',
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    reason: ''
  });

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const fetchMyLeaves = async () => {
    try {
      setLoading(true);
      const { data } = await leaveService.getMyLeaves();
      setLeaves(data.data || []);
    } catch (error) {
      toast.error('Failed to load leave history');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.reason.trim()) return toast.error('Please provide a reason');
    
    try {
      setSubmitLoading(true);
      await leaveService.applyLeave(formData);
      toast.success('Leave application submitted successfully!');
      setOpenModal(false);
      fetchMyLeaves();
      // Reset form
      setFormData({
        type: 'casual',
        startDate: dayjs().format('YYYY-MM-DD'),
        endDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
        reason: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitLoading(false);
    }
  };

  const columns = [
    { 
      field: 'type', 
      headerName: 'Leave Type', 
      width: 150,
      renderCell: (params) => <Typography sx={{ textTransform: 'capitalize' }}>{params.value}</Typography>
    },
    { 
      field: 'startDate', 
      headerName: 'From Date', 
      width: 130,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'endDate', 
      headerName: 'To Date', 
      width: 130,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'totalDays', 
      headerName: 'Total Days', 
      width: 100 
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 130,
      renderCell: (params) => {
        let color = 'default';
        if (params.value === 'pending') color = 'warning';
        if (params.value === 'approved') color = 'success';
        if (params.value === 'rejected') color = 'error';
        return <Chip label={params.value} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    },
    { 
      field: 'reason', 
      headerName: 'Reason', 
      flex: 1, 
      minWidth: 200 
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#10b981', color: 'white', display: 'flex' }}>
            <EventNoteIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Leave Application
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Apply for time off and track the status of your requests.
            </Typography>
          </Box>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => setOpenModal(true)}
          sx={{ borderRadius: 2, bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
        >
          Apply for Leave
        </Button>
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={leaves}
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
              pagination: { paginationModel: { pageSize: 10 } },
              sorting: { sortModel: [{ field: 'startDate', sort: 'desc' }] }
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>

      {/* Apply Leave Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle>New Leave Request</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField 
                  select fullWidth required 
                  label="Leave Type" 
                  name="type"
                  value={formData.type} 
                  onChange={handleChange}
                >
                  {leaveTypes.map(option => (
                    <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth required 
                  type="date"
                  label="Start Date" 
                  name="startDate"
                  value={formData.startDate} 
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth required 
                  type="date"
                  label="End Date" 
                  name="endDate"
                  value={formData.endDate} 
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth required multiline rows={4}
                  label="Reason for Leave" 
                  name="reason"
                  value={formData.reason} 
                  onChange={handleChange}
                  placeholder="Please provide details about your leave request..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenModal(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitLoading} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>
              {submitLoading ? <CircularProgress size={24} /> : 'Submit Request'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default LeaveApplication;
