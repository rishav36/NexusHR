import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Grid,
  Paper,
  Divider,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import StarIcon from '@mui/icons-material/Star';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';

const AIEvaluationModal = ({ open, onClose, evaluationData, candidateName }) => {
  if (!evaluationData) return null;

  const {
    overallFit,
    strengths = [],
    weaknesses = [],
    recommendation,
    skillMatch = [],
    experienceMatch,
    educationMatch,
    summary
  } = evaluationData;

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 65) return '#3b82f6'; // Blue
    if (score >= 45) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  const getRecColor = (rec) => {
    switch (rec) {
      case 'strong_hire': return 'success';
      case 'hire': return 'primary';
      case 'maybe': return 'warning';
      case 'no_hire': return 'error';
      default: return 'default';
    }
  };

  const getRecLabel = (rec) => {
    switch (rec) {
      case 'strong_hire': return 'Strong Hire';
      case 'hire': return 'Hire';
      case 'maybe': return 'Maybe';
      case 'no_hire': return 'No Hire';
      default: return rec;
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.1)' } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box>
          <Typography variant="h5" fontWeight="bold">
            AI Evaluation: {candidateName}
          </Typography>
          <Chip 
            label={getRecLabel(recommendation)} 
            color={getRecColor(recommendation)} 
            size="small" 
            sx={{ mt: 1, fontWeight: 'bold' }} 
          />
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        
        {/* Overall Fit Section */}
        <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <Box
              sx={{
                width: 80, height: 80, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `4px solid ${getScoreColor(overallFit)}`,
                bgcolor: 'rgba(255,255,255,0.02)'
              }}
            >
              <Typography variant="h4" fontWeight="bold" sx={{ color: getScoreColor(overallFit) }}>
                {overallFit}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight="600" gutterBottom>Executive Summary</Typography>
            <Typography variant="body1" color="text.secondary">
              {summary}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Strengths & Weaknesses */}
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 2, bgcolor: 'rgba(16, 185, 129, 0.05)', borderRadius: 2, height: '100%', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#10b981', display: 'flex', alignItems: 'center', mb: 2 }}>
                <ThumbUpIcon sx={{ mr: 1, fontSize: 20 }} /> Strengths
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.secondary' }}>
                {strengths.map((str, idx) => (
                  <Typography component="li" key={idx} variant="body2" sx={{ mb: 1 }}>{str}</Typography>
                ))}
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 2, bgcolor: 'rgba(239, 68, 68, 0.05)', borderRadius: 2, height: '100%', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#ef4444', display: 'flex', alignItems: 'center', mb: 2 }}>
                <ThumbDownIcon sx={{ mr: 1, fontSize: 20 }} /> Areas for Concern
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.secondary' }}>
                {weaknesses.map((wk, idx) => (
                  <Typography component="li" key={idx} variant="body2" sx={{ mb: 1 }}>{wk}</Typography>
                ))}
              </Box>
            </Paper>
          </Grid>

          {/* Skill Match */}
          <Grid item xs={12}>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, mt: 1 }}>Skill Assessment</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {skillMatch.map((skillObj, idx) => (
                <Chip
                  key={idx}
                  icon={skillObj.matched ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                  label={skillObj.skill}
                  color={skillObj.matched ? 'success' : 'default'}
                  variant={skillObj.matched ? 'filled' : 'outlined'}
                  sx={{ 
                    bgcolor: skillObj.matched ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                    color: skillObj.matched ? '#34d399' : 'text.secondary',
                    borderColor: skillObj.matched ? 'transparent' : 'rgba(255,255,255,0.2)'
                  }}
                />
              ))}
            </Box>
          </Grid>

          {/* Experience & Education */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">Experience Match</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>{experienceMatch || 'Not evaluated'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">Education Match</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>{educationMatch || 'Not evaluated'}</Typography>
          </Grid>
        </Grid>

      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} variant="outlined" color="inherit" sx={{ borderRadius: 2 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AIEvaluationModal;
