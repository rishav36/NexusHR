import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, TextField, Button, Avatar, 
  Grid, CircularProgress, Divider, InputAdornment, Tooltip 
} from '@mui/material';
import { motion } from 'framer-motion';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LinkIcon from '@mui/icons-material/Link';
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import { useAuth } from '../../context/AuthContext';

const ProfileSettings = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatar: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile({
        name: formData.name,
        avatar: formData.avatar
      });
    } catch (error) {
      // Error handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(16, 185, 129, 0.05))', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#6366f1', color: 'white', display: 'flex' }}>
            <PersonIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Profile Settings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your personal information and avatar.
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Main Content */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar 
              src={formData.avatar || undefined}
              sx={{ width: 120, height: 120, mb: 3, border: '4px solid rgba(99, 102, 241, 0.2)', bgcolor: 'primary.main', fontSize: '3rem' }}
            >
              {formData.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h6" fontWeight="bold">{formData.name}</Typography>
            <Typography color="text.secondary" sx={{ textTransform: 'capitalize', mb: 2 }}>{user?.role?.replace('_', ' ')}</Typography>
            <ChipRole role={user?.role} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Typography variant="h6" fontWeight="bold" mb={3}>Personal Information</Typography>
            
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Tooltip title="Email cannot be changed" placement="top">
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      value={formData.email}
                      disabled
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon color="action" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <LockIcon fontSize="small" color="disabled" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Tooltip>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Profile Picture URL"
                    name="avatar"
                    value={formData.avatar}
                    onChange={handleChange}
                    placeholder="https://example.com/my-photo.jpg"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LinkIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Provide a direct link to an image file (e.g., .png, .jpg) to update your avatar.
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.05)' }} />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading || !formData.name}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                  sx={{ 
                    py: 1.5, px: 4, borderRadius: 2, 
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #4338ca)' }
                  }}
                >
                  Save Changes
                </Button>
              </Box>
            </form>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

const ChipRole = ({ role }) => {
  let color = '#94a3b8';
  let bg = 'rgba(148, 163, 184, 0.1)';
  
  if (role === 'admin') { color = '#ef4444'; bg = 'rgba(239, 68, 68, 0.1)'; }
  if (role === 'senior_manager') { color = '#f59e0b'; bg = 'rgba(245, 158, 11, 0.1)'; }
  if (role === 'hr_recruiter') { color = '#0ea5e9'; bg = 'rgba(14, 165, 233, 0.1)'; }
  if (role === 'employee') { color = '#10b981'; bg = 'rgba(16, 185, 129, 0.1)'; }

  return (
    <Box sx={{ 
      px: 2, py: 0.5, borderRadius: 4, 
      bgcolor: bg, color: color, 
      fontWeight: 'bold', fontSize: '0.8rem',
      textTransform: 'uppercase', letterSpacing: 1
    }}>
      {role?.replace('_', ' ')}
    </Box>
  );
}

export default ProfileSettings;
