import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, CircularProgress, Chip, IconButton, Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import leaveService from '../../services/leaveService';

const LeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [approvalNote, setApprovalNote] = useState('');
  const [actionType, setActionType] = useState('approved'); // 'approved' or 'rejected'

  useEffect(() => {
    fetchPendingLeaves();
  }, []);

  const fetchPendingLeaves = async () => {
    try {
      setLoading(true);
      const { data } = await leaveService.getPendingLeaves();
      setLeaves(data.data || []);
    } catch (error) {
      toast.error('Failed to load pending leaves');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAction = (leave, type) => {
    setSelectedLeave(leave);
    setActionType(type);
    setApprovalNote('');
    setOpenDialog(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedLeave) return;
    try {
      setActionLoading(true);
      await leaveService.approveRejectLeave(selectedLeave._id, { 
        status: actionType, 
        approvalNote 
      });
      toast.success(`Leave request ${actionType} successfully!`);
      setOpenDialog(false);
      fetchPendingLeaves(); // refresh
    } catch (error) {
      toast.error(`Failed to ${actionType} leave request`);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { 
      field: 'employee', 
      headerName: 'Employee', 
      width: 200,
      renderCell: (params) => {
        const emp = params.row.employeeId;
        return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
      }
    },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 150,
      renderCell: (params) => params.row.employeeId?.department || 'N/A'
    },
    { 
      field: 'type', 
      headerName: 'Leave Type', 
      width: 130,
      renderCell: (params) => <Typography sx={{ textTransform: 'capitalize' }}>{params.value}</Typography>
    },
    { 
      field: 'dates', 
      headerName: 'Dates', 
      width: 200,
      renderCell: (params) => `${new Date(params.row.startDate).toLocaleDateString()} - ${new Date(params.row.endDate).toLocaleDateString()}`
    },
    { 
      field: 'totalDays', 
      headerName: 'Days', 
      width: 80 
    },
    { 
      field: 'reason', 
      headerName: 'Reason', 
      flex: 1, 
      minWidth: 150 
    },
    {
      field: 'actions',
      headerName: 'Action',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Approve">
            <IconButton color="success" onClick={() => handleOpenAction(params.row, 'approved')}>
              <CheckCircleOutlineIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Reject">
            <IconButton color="error" onClick={() => handleOpenAction(params.row, 'rejected')}>
              <CancelOutlinedIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(16, 185, 129, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#3b82f6', color: 'white', display: 'flex' }}>
            <FactCheckIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Leave Approvals
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Review and manage pending leave requests from employees.
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={leaves}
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
              sorting: { sortModel: [{ field: 'startDate', sort: 'asc' }] }
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>

      {/* Approval Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle sx={{ color: actionType === 'approved' ? 'success.main' : 'error.main' }}>
          {actionType === 'approved' ? 'Approve Leave' : 'Reject Leave'}
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Are you sure you want to {actionType === 'approved' ? 'approve' : 'reject'} this {selectedLeave?.totalDays}-day {selectedLeave?.type} leave request?
          </Typography>
          <TextField 
            fullWidth multiline rows={3}
            label="Optional Note to Employee" 
            value={approvalNote}
            onChange={(e) => setApprovalNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
          <Button 
            onClick={handleConfirmAction} 
            variant="contained" 
            disabled={actionLoading} 
            color={actionType === 'approved' ? 'success' : 'error'}
          >
            {actionLoading ? <CircularProgress size={24} color="inherit" /> : `Confirm ${actionType}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeaveApprovals;
