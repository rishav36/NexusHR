import { Box, Typography, alpha } from '@mui/material';
import { motion } from 'framer-motion';

const LoadingScreen = () => (
  <Box
    sx={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: '#0a0e1a',
      zIndex: 9999,
    }}
  >
    {/* Ambient glow */}
    <Box sx={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', filter: 'blur(40px)' }} />

    {/* Logo */}
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <Typography variant="h3" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, mb: 4, background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 50%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        NexusHR
      </Typography>
    </motion.div>

    {/* Loading dots */}
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -12, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, delay: i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: `linear-gradient(135deg, #6366f1, ${i === 1 ? '#818cf8' : '#06b6d4'})` }} />
        </motion.div>
      ))}
    </Box>

    {/* Loading ring */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      style={{ position: 'absolute', width: 80, height: 80 }}
    >
      <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid transparent', borderTop: `2px solid ${alpha('#6366f1', 0.6)}`, borderRight: `2px solid ${alpha('#818cf8', 0.3)}` }} />
    </motion.div>
  </Box>
);

export default LoadingScreen;
