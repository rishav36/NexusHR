import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, CircularProgress, Rating, Grid, MenuItem
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import StarIcon from '@mui/icons-material/Star';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RateReviewIcon from '@mui/icons-material/RateReview';
import performanceService from '../../services/performanceService';
import employeeService from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';

const PerformanceReport = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    employeeId: '',
    period: 'Q2 2026',
    ratings: {
      productivity: 5,
      quality: 5,
      teamwork: 5,
      communication: 5,
      leadership: 5
    },
    comments: '',
    goals: ''
  });

  const isManagerOrAdmin = ['admin', 'senior_manager', 'hr_recruiter'].includes(user?.role);

  useEffect(() => {
    fetchReviews();
    if (isManagerOrAdmin) {
      fetchEmployees();
    }
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data } = isManagerOrAdmin
        ? await performanceService.getAllReviews({ limit: 100 })
        : await performanceService.getMyReviews();
      setReviews(data.data || []);
    } catch (error) {
      toast.error('Failed to load performance reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const { data } = await employeeService.getEmployees({ limit: 200 });
      setEmployees(data.data || []);
    } catch (error) {
      // Handle silently
    }
  };

  const handleRatingChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      ratings: { ...prev.ratings, [field]: value }
    }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!formData.employeeId) {
      return toast.error('Please select an employee');
    }
    
    try {
      setActionLoading(true);
      // Backend expects an array of goal objects and feedback instead of comments
      const payload = {
        ...formData,
        feedback: formData.comments,
        goals: formData.goals.split('\n').filter(g => g.trim() !== '').map(g => ({ title: g.trim() }))
      };
      
      await performanceService.createReview(payload);
      toast.success('Performance review submitted successfully!');
      setOpenAddModal(false);
      fetchReviews();
      // Reset
      setFormData({
        employeeId: '', period: 'Q2 2026', comments: '', goals: '',
        ratings: { productivity: 5, quality: 5, teamwork: 5, communication: 5, leadership: 5 }
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { 
      field: 'employeeId', 
      headerName: 'Employee', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => {
        const emp = params.row.employeeId;
        return emp ? `${emp.firstName} ${emp.lastName}` : 'You';
      }
    },
    { field: 'period', headerName: 'Period', width: 120 },
    { 
      field: 'overallScore', 
      headerName: 'Overall Score', 
      width: 150,
      renderCell: (params) => {
        const score = params.value;
        const color = score >= 4.5 ? 'success.main' : score >= 3 ? 'warning.main' : 'error.main';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Rating value={score} precision={0.1} readOnly size="small" />
            <Typography variant="body2" fontWeight="bold" color={color}>{score?.toFixed(1)}</Typography>
          </Box>
        );
      }
    },
    { 
      field: 'reviewerId', 
      headerName: 'Reviewed By', 
      width: 150,
      renderCell: (params) => params.row.reviewerId?.name || 'Manager'
    },
    { 
      field: 'createdAt', 
      headerName: 'Date', 
      width: 130,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(16, 185, 129, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f59e0b', color: 'white', display: 'flex' }}>
            <AssessmentIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Performance Reports
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isManagerOrAdmin ? "Evaluate employees, set goals, and track overall productivity." : "View your performance appraisals and goals."}
            </Typography>
          </Box>
        </Box>
        {isManagerOrAdmin && (
          <Button 
            variant="contained" 
            startIcon={<RateReviewIcon />}
            onClick={() => setOpenAddModal(true)}
            sx={{ borderRadius: 2, bgcolor: '#f59e0b', '&:hover': { bgcolor: '#d97706' } }}
          >
            Create Review
          </Button>
        )}
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={reviews}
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
              sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] }
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>

      {/* Create Review Modal */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle>New Performance Review</DialogTitle>
        <form onSubmit={handleSubmitReview}>
          <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField select fullWidth required label="Select Employee" value={formData.employeeId} onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}>
                  {employees.map(emp => (
                    <MenuItem key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.department})</MenuItem>
                  ))}
                  {employees.length === 0 && <MenuItem disabled>Loading employees...</MenuItem>}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth required label="Review Period (e.g. Q2 2026)" value={formData.period} onChange={(e) => setFormData({ ...formData, period: e.target.value })} />
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>Ratings (1-5)</Typography>
                <Grid container spacing={2}>
                  {Object.keys(formData.ratings).map(skill => (
                    <Grid item xs={12} sm={6} md={4} key={skill} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: 'rgba(255,255,255,0.02)', p: 1.5, borderRadius: 2 }}>
                      <Typography sx={{ textTransform: 'capitalize' }}>{skill}</Typography>
                      <Rating 
                        value={formData.ratings[skill]} 
                        onChange={(e, newValue) => handleRatingChange(skill, newValue)} 
                        icon={<StarIcon fontSize="small" />}
                        emptyIcon={<StarIcon fontSize="small" style={{ opacity: 0.2 }} />}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <TextField fullWidth required multiline rows={3} label="Overall Comments & Feedback" value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} />
              </Grid>
              
              <Grid item xs={12}>
                <TextField fullWidth multiline rows={3} label="Goals for next period (One per line)" value={formData.goals} onChange={(e) => setFormData({ ...formData, goals: e.target.value })} placeholder="Increase sales by 10%\nComplete AWS Certification" />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenAddModal(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={actionLoading} sx={{ bgcolor: '#f59e0b', '&:hover': { bgcolor: '#d97706' } }}>
              {actionLoading ? <CircularProgress size={24} /> : 'Submit Review'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default PerformanceReport;
