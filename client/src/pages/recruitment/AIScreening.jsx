import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Grid, Select, MenuItem, FormControl, InputLabel, 
  Button, IconButton, Chip, Tooltip, CircularProgress, alpha
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

import SmartToyIcon from '@mui/icons-material/SmartToy';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import InsightsIcon from '@mui/icons-material/Insights';
import ForumIcon from '@mui/icons-material/Forum';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import recruitmentService from '../../services/recruitmentService';
import AIEvaluationModal from '../../components/ai/AIEvaluationModal';
import AIInterviewChat from '../../components/ai/AIInterviewChat';

const AIScreening = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null);

  // Modals state
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchApplications(selectedJob);
    } else {
      setApplications([]);
    }
  }, [selectedJob]);

  const fetchJobs = async () => {
    try {
      const { data } = await recruitmentService.getJobs({ limit: 50 });
      setJobs(data.data || []);
    } catch (error) {
      toast.error('Failed to load jobs');
    }
  };

  const fetchApplications = async (jobId) => {
    try {
      setLoading(true);
      const { data } = await recruitmentService.getApplications(jobId);
      setApplications(data.data || []);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleScreenResume = async (id) => {
    try {
      setLoadingAction(id);
      await recruitmentService.screenResume(id);
      toast.success('Resume screened successfully!');
      fetchApplications(selectedJob);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Screening failed');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleBatchScreen = async () => {
    if (!selectedJob) return;
    try {
      setLoadingAction('batch');
      const { data } = await recruitmentService.batchScreenResumes(selectedJob);
      toast.success(`Screened ${data.data.screened} resumes.`);
      fetchApplications(selectedJob);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Batch screening failed');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleViewInsights = async (id) => {
    try {
      setLoadingAction(`insights-${id}`);
      const { data } = await recruitmentService.getAIEvaluation(id);
      setSelectedEvaluation(data.data.aiEvaluation);
      setSelectedApplication(data.data);
      setEvalModalOpen(true);
    } catch (error) {
      toast.error('Failed to load insights');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleOpenInterview = (app) => {
    setSelectedApplication(app);
    setChatModalOpen(true);
  };

  const handleCloseChat = (shouldRefresh) => {
    setChatModalOpen(false);
    setSelectedApplication(null);
    if (shouldRefresh === true && selectedJob) {
      fetchApplications(selectedJob);
    }
  };

  const columns = [
    { field: 'candidateName', headerName: 'Candidate Name', flex: 1, minWidth: 150 },
    { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
    { 
      field: 'interviewStatus', 
      headerName: 'Status', 
      width: 130,
      renderCell: (params) => {
        let color = 'default';
        if (params.value === 'screened') color = 'info';
        if (params.value === 'interviewed') color = 'secondary';
        if (params.value === 'hired') color = 'success';
        if (params.value === 'rejected') color = 'error';
        return <Chip label={params.value} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    },
    { 
      field: 'aiScore', 
      headerName: 'AI Fit Score', 
      width: 130,
      renderCell: (params) => {
        const score = params.value;
        if (!score) return <Typography variant="body2" color="text.secondary">-</Typography>;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ 
              width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              bgcolor: score >= 80 ? alpha('#10b981', 0.1) : score >= 60 ? alpha('#3b82f6', 0.1) : alpha('#f59e0b', 0.1),
              color: score >= 80 ? '#10b981' : score >= 60 ? '#3b82f6' : '#f59e0b',
              fontWeight: 'bold', fontSize: '0.8rem'
            }}>
              {score}
            </Box>
          </Box>
        );
      }
    },
    {
      field: 'actions',
      headerName: 'AI Actions',
      width: 200,
      sortable: false,
      renderCell: (params) => {
        const app = params.row;
        const isScreened = app.interviewStatus !== 'pending';
        
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Screen Resume">
              <IconButton 
                size="small" 
                onClick={() => handleScreenResume(app._id)}
                disabled={loadingAction === app._id}
                color={isScreened ? 'default' : 'primary'}
                sx={{ bgcolor: isScreened ? 'transparent' : alpha('#6366f1', 0.1) }}
              >
                {loadingAction === app._id ? <CircularProgress size={20} /> : <AutorenewIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
            
            <Tooltip title="View AI Insights">
              <span>
                <IconButton 
                  size="small" 
                  onClick={() => handleViewInsights(app._id)}
                  disabled={!isScreened || loadingAction === `insights-${app._id}`}
                  color="info"
                  sx={{ bgcolor: isScreened ? alpha('#0ea5e9', 0.1) : 'transparent' }}
                >
                  {loadingAction === `insights-${app._id}` ? <CircularProgress size={20} /> : <InsightsIcon fontSize="small" />}
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="AI Interview Simulator">
              <span>
                <IconButton 
                  size="small" 
                  onClick={() => handleOpenInterview(app)}
                  disabled={!isScreened}
                  color="secondary"
                  sx={{ bgcolor: isScreened ? alpha('#ec4899', 0.1) : 'transparent' }}
                >
                  <ForumIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        );
      }
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(6, 182, 212, 0.05))', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
          <SmartToyIcon sx={{ fontSize: 200 }} />
        </Box>
        <Grid container spacing={3} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
                <SmartToyIcon />
              </Box>
              <Typography variant="h4" fontWeight="800" sx={{ background: 'linear-gradient(to right, #818cf8, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AI Screening & Interviews
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary" sx={{ ml: 8, maxWidth: 600 }}>
              Leverage Gemini AI to analyze resumes, identify top talent, and conduct initial interactive interview simulations to save time and hire better.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <FormControl fullWidth size="small" sx={{ maxWidth: 250, bgcolor: 'background.paper', borderRadius: 1 }}>
              <InputLabel>Select Job Posting</InputLabel>
              <Select
                value={selectedJob}
                label="Select Job Posting"
                onChange={(e) => setSelectedJob(e.target.value)}
              >
                {jobs.map((job) => (
                  <MenuItem key={job._id} value={job._id}>{job.title} ({job.department})</MenuItem>
                ))}
                {jobs.length === 0 && <MenuItem disabled>No open jobs found</MenuItem>}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)', minHeight: 400 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Applications {applications.length > 0 && `(${applications.length})`}
          </Typography>
          {selectedJob && (
            <Button 
              variant="contained" 
              startIcon={loadingAction === 'batch' ? <CircularProgress size={20} color="inherit" /> : <AutorenewIcon />}
              onClick={handleBatchScreen}
              disabled={applications.length === 0 || loadingAction === 'batch'}
              sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
            >
              Batch Screen Pending
            </Button>
          )}
        </Box>

        {!selectedJob ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 300, color: 'text.secondary' }}>
            <CheckCircleIcon sx={{ fontSize: 64, opacity: 0.2, mb: 2 }} />
            <Typography variant="h6">Select a Job</Typography>
            <Typography variant="body2">Choose a job posting from the dropdown to view and screen applications.</Typography>
          </Box>
        ) : (
          <Box sx={{ height: 500, width: '100%' }}>
            <DataGrid
              rows={applications}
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
                sorting: { sortModel: [{ field: 'aiScore', sort: 'desc' }] }
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </Box>
        )}
      </Paper>

      <AIEvaluationModal
        open={evalModalOpen}
        onClose={() => setEvalModalOpen(false)}
        evaluationData={selectedEvaluation}
        candidateName={selectedApplication?.candidateName}
      />

      <AIInterviewChat
        open={chatModalOpen}
        onClose={handleCloseChat}
        application={selectedApplication}
      />
      
    </Box>
  );
};

export default AIScreening;
