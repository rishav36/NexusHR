import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Chip, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, MenuItem, CircularProgress,
  Grid
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import WorkIcon from '@mui/icons-material/Work';
import AddIcon from '@mui/icons-material/Add';
import toast from 'react-hot-toast';
import recruitmentService from '../../services/recruitmentService';
import { useAuth } from '../../context/AuthContext';

const JobPostings = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    department: 'Engineering',
    description: '',
    requirements: '',
    skills: '',
    experience: '',
    salaryMin: '',
    salaryMax: '',
    location: '',
    type: 'full_time',
    deadline: ''
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data } = await recruitmentService.getJobs({ limit: 100 });
      setJobs(data.data || []);
    } catch (error) {
      toast.error('Failed to load job postings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const payload = {
        title: formData.title,
        department: formData.department,
        description: formData.description,
        requirements: formData.requirements.split(',').map(r => r.trim()),
        skills: formData.skills.split(',').map(s => s.trim()),
        experience: formData.experience,
        salaryRange: {
          min: Number(formData.salaryMin),
          max: Number(formData.salaryMax)
        },
        location: formData.location,
        type: formData.type,
        deadline: formData.deadline
      };

      await recruitmentService.createJob(payload);
      toast.success('Job posted successfully');
      setOpenAddModal(false);
      fetchJobs();
      setFormData({
        title: '', department: 'Engineering', description: '', requirements: '', 
        skills: '', experience: '', salaryMin: '', salaryMax: '', location: '', 
        type: 'full_time', deadline: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { field: 'title', headerName: 'Job Title', flex: 1, minWidth: 200 },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 150,
      renderCell: (params) => (
        <Chip label={params.value} size="small" sx={{ bgcolor: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', fontWeight: 600 }} />
      )
    },
    { field: 'location', headerName: 'Location', width: 130 },
    { 
      field: 'type', 
      headerName: 'Type', 
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value.replace('_', ' ')} size="small" sx={{ textTransform: 'capitalize' }} />
      )
    },
    { field: 'applicationsCount', headerName: 'Applications', width: 120, align: 'center', headerAlign: 'center' },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => {
        let color = 'default';
        if (params.value === 'open') color = 'success';
        if (params.value === 'closed') color = 'error';
        if (params.value === 'on_hold') color = 'warning';
        return <Chip label={params.value.replace('_', ' ')} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#ec4899', color: 'white', display: 'flex' }}>
            <WorkIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Job Postings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage open positions and track recruitment.
            </Typography>
          </Box>
        </Box>
        {(user?.role === 'admin' || user?.role === 'hr_recruiter') && (
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={() => setOpenAddModal(true)}
            sx={{ borderRadius: 2, bgcolor: '#ec4899', '&:hover': { bgcolor: '#db2777' } }}
          >
            Post New Job
          </Button>
        )}
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={jobs}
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

      {/* Add Job Modal */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle>Post New Job</DialogTitle>
        <form onSubmit={handleAddJob}>
          <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Job Title" name="title" value={formData.title} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth select label="Department" name="department" value={formData.department} onChange={handleChange} size="small">
                  {['Engineering', 'HR', 'Marketing', 'Sales', 'Finance', 'Design'].map(d => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth required multiline rows={3} label="Description" name="description" value={formData.description} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Requirements (comma separated)" name="requirements" value={formData.requirements} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Skills (comma separated)" name="skills" value={formData.skills} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Experience (e.g. 2-4 years)" name="experience" value={formData.experience} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Location" name="location" value={formData.location} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Salary Min (₹)" type="number" name="salaryMin" value={formData.salaryMin} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Salary Max (₹)" type="number" name="salaryMax" value={formData.salaryMax} onChange={handleChange} size="small" />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth select label="Job Type" name="type" value={formData.type} onChange={handleChange} size="small">
                  <MenuItem value="full_time">Full Time</MenuItem>
                  <MenuItem value="part_time">Part Time</MenuItem>
                  <MenuItem value="contract">Contract</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required type="date" label="Deadline" InputLabelProps={{ shrink: true }} name="deadline" value={formData.deadline} onChange={handleChange} size="small" />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenAddModal(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading} sx={{ bgcolor: '#ec4899', '&:hover': { bgcolor: '#db2777' } }}>
              {loading ? <CircularProgress size={24} /> : 'Post Job'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default JobPostings;
