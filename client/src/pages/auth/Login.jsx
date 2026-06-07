import { useState } from 'react';
import { Box, TextField, Button, Typography, InputAdornment, IconButton, Checkbox, FormControlLabel, Alert, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  // Floating orbs for the left panel
  const orbs = [
    { size: 300, x: '10%', y: '20%', color: '#6366f1', delay: 0 },
    { size: 200, x: '60%', y: '60%', color: '#ec4899', delay: 1 },
    { size: 150, x: '70%', y: '10%', color: '#06b6d4', delay: 0.5 },
    { size: 100, x: '20%', y: '70%', color: '#818cf8', delay: 1.5 },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#0a0e1a' }}>
      {/* Left - Branding */}
      <Box sx={{ flex: 1, display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(236,72,153,0.05) 100%)' }}>
        {/* Floating orbs */}
        {orbs.map((orb, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 6 + i * 2, delay: orb.delay, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              width: orb.size,
              height: orb.size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${alpha(orb.color, 0.15)} 0%, transparent 70%)`,
              left: orb.x,
              top: orb.y,
              filter: 'blur(40px)',
            }}
          />
        ))}

        {/* Grid pattern */}
        <Box sx={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 40px' }}>
          {/* Logo */}
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
            <Box sx={{
              width: 80, height: 80, borderRadius: '22px', mx: 'auto', mb: 4,
              background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 50%, #06b6d4 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 800, color: '#fff', fontFamily: '"Plus Jakarta Sans"',
              boxShadow: '0 20px 60px rgba(99,102,241,0.4)',
            }}>
              N
            </Box>
          </motion.div>

          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, background: 'linear-gradient(135deg, #f1f5f9 0%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: { md: '2.5rem', lg: '3rem' } }}>
            NexusHR
          </Typography>
          <Typography variant="h5" sx={{ color: alpha('#f1f5f9', 0.7), fontWeight: 400, mb: 4, maxWidth: 400, lineHeight: 1.6, fontSize: '1.1rem' }}>
            AI-Powered Human Resource Management System
          </Typography>

          {/* Feature cards */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 350, mx: 'auto' }}>
            {[
              { icon: '🤖', text: 'AI Resume Screening & Interviews' },
              { icon: '📊', text: 'Advanced Analytics Dashboard' },
              { icon: '⚡', text: 'Real-time Attendance Tracking' },
            ].map((feature, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.15 }}>
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: '14px',
                  bgcolor: alpha('#1e293b', 0.4), border: '1px solid rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(10px)',
                }}>
                  <Typography sx={{ fontSize: '1.4rem' }}>{feature.icon}</Typography>
                  <Typography variant="body2" sx={{ color: '#94a3b8', fontWeight: 500 }}>{feature.text}</Typography>
                </Box>
              </motion.div>
            ))}
          </Box>
        </motion.div>
      </Box>

      {/* Right - Login Form */}
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4, maxWidth: { md: 520 } }}>
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          style={{ width: '100%', maxWidth: 420 }}
        >
          {/* Mobile logo */}
          <Box sx={{ display: { xs: 'block', md: 'none' }, textAlign: 'center', mb: 5 }}>
            <Box sx={{ width: 56, height: 56, borderRadius: '16px', mx: 'auto', mb: 2, background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, color: '#fff', fontFamily: '"Plus Jakarta Sans"' }}>
              N
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #818cf8, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              NexusHR
            </Typography>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Welcome back</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
            Sign in to your account to continue
          </Typography>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>
            </motion.div>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? 'text' : 'password'}
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} size="small" sx={{ color: 'text.secondary' }}>
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <FormControlLabel
                control={<Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} size="small" sx={{ color: alpha('#6366f1', 0.5), '&.Mui-checked': { color: '#6366f1' } }} />}
                label={<Typography variant="body2" sx={{ color: 'text.secondary' }}>Remember me</Typography>}
              />
              <Typography variant="body2" sx={{ color: '#6366f1', cursor: 'pointer', fontWeight: 500, '&:hover': { color: '#818cf8' } }}>
                Forgot password?
              </Typography>
            </Box>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
                  boxShadow: '0 8px 32px rgba(99,102,241,0.35)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                    boxShadow: '0 12px 40px rgba(99,102,241,0.5)',
                  },
                  '&:disabled': {
                    background: alpha('#6366f1', 0.3),
                  },
                }}
                endIcon={!loading && <ArrowForwardIcon />}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </motion.div>
          </Box>

          {/* Demo hint */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <Box sx={{ mt: 4, p: 2.5, borderRadius: '14px', bgcolor: alpha('#1e293b', 0.5), border: '1px solid rgba(255,255,255,0.05)' }}>
              <Typography variant="caption" sx={{ color: '#6366f1', fontWeight: 600, display: 'block', mb: 1 }}>
                🔑 Demo Credentials
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', lineHeight: 1.8 }}>
                Admin: admin@nexushr.com / admin123<br />
                Manager: manager@nexushr.com / manager123<br />
                HR: hr@nexushr.com / hr123<br />
                Employee: employee@nexushr.com / emp123
              </Typography>
            </Box>
          </motion.div>
        </motion.div>
      </Box>
    </Box>
  );
};

export default Login;
