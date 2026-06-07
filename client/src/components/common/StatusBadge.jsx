import { Chip, alpha } from '@mui/material';

const statusConfig = {
  active: { color: '#10b981', label: 'Active' },
  approved: { color: '#10b981', label: 'Approved' },
  present: { color: '#10b981', label: 'Present' },
  completed: { color: '#10b981', label: 'Completed' },
  processed: { color: '#10b981', label: 'Processed' },
  accepted: { color: '#10b981', label: 'Accepted' },
  open: { color: '#10b981', label: 'Open' },
  pending: { color: '#f59e0b', label: 'Pending' },
  in_review: { color: '#f59e0b', label: 'In Review' },
  screening: { color: '#f59e0b', label: 'Screening' },
  on_hold: { color: '#f59e0b', label: 'On Hold' },
  rejected: { color: '#ef4444', label: 'Rejected' },
  absent: { color: '#ef4444', label: 'Absent' },
  terminated: { color: '#ef4444', label: 'Terminated' },
  closed: { color: '#ef4444', label: 'Closed' },
  failed: { color: '#ef4444', label: 'Failed' },
  on_leave: { color: '#06b6d4', label: 'On Leave' },
  half_day: { color: '#818cf8', label: 'Half Day' },
  late: { color: '#f97316', label: 'Late' },
  interview: { color: '#8b5cf6', label: 'Interview' },
  shortlisted: { color: '#6366f1', label: 'Shortlisted' },
  inactive: { color: '#64748b', label: 'Inactive' },
};

const StatusBadge = ({ status, label, size = 'small', sx = {} }) => {
  const normalizedStatus = String(status).toLowerCase().replace(/\s+/g, '_');
  const config = statusConfig[normalizedStatus] || { color: '#94a3b8', label: status };
  const displayLabel = label || config.label;

  return (
    <Chip
      label={displayLabel}
      size={size}
      sx={{
        bgcolor: alpha(config.color, 0.12),
        color: config.color,
        fontWeight: 600,
        fontSize: '0.75rem',
        borderRadius: '8px',
        border: `1px solid ${alpha(config.color, 0.2)}`,
        boxShadow: `0 0 12px ${alpha(config.color, 0.1)}`,
        '& .MuiChip-label': { px: 1.5 },
        ...sx,
      }}
    />
  );
};

export default StatusBadge;
