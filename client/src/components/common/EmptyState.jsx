import { Box, Typography, Button, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import InboxIcon from '@mui/icons-material/InboxOutlined';

const EmptyState = ({ icon: Icon = InboxIcon, title = 'No data found', message = 'There are no items to display at the moment.', actionLabel, onAction }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, px: 3 }}>
      <Box
        sx={{
          width: 100,
          height: 100,
          borderRadius: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: (t) => `linear-gradient(135deg, ${alpha(t.palette.primary.main, 0.1)} 0%, ${alpha(t.palette.primary.main, 0.05)} 100%)`,
          border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
          mb: 3,
        }}
      >
        <Icon sx={{ fontSize: 48, color: 'text.secondary' }} />
      </Box>
      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>{title}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', maxWidth: 400, mb: actionLabel ? 3 : 0 }}>
        {message}
      </Typography>
      {actionLabel && onAction && (
        <Button variant="contained" onClick={onAction}>{actionLabel}</Button>
      )}
    </Box>
  </motion.div>
);

export default EmptyState;
