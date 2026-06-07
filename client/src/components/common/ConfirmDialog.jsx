import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, alpha } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const ConfirmDialog = ({ open, title = 'Confirm Action', message = 'Are you sure you want to proceed?', confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, severity = 'warning' }) => {
  const colors = { warning: '#f59e0b', error: '#ef4444', info: '#06b6d4' };
  const color = colors[severity] || colors.warning;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha(color, 0.1), border: `1px solid ${alpha(color, 0.2)}` }}>
          <WarningAmberIcon sx={{ color, fontSize: 22 }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>{title}</Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button variant="outlined" onClick={onCancel} sx={{ color: 'text.secondary', borderColor: 'rgba(255,255,255,0.1)' }}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          sx={{
            bgcolor: severity === 'error' ? 'error.main' : 'primary.main',
            '&:hover': { bgcolor: severity === 'error' ? 'error.dark' : 'primary.dark' },
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
