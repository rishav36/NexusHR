import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Chip, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, CircularProgress, Tooltip, IconButton
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AddCardIcon from '@mui/icons-material/AddCard';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import payrollService from '../../services/payrollService';
import { useAuth } from '../../context/AuthContext';

const PayrollDashboard = () => {
  const { user } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openGenerateModal, setOpenGenerateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });

  const isAdminOrHR = user?.role === 'admin' || user?.role === 'hr_recruiter' || user?.role === 'senior_manager';

  useEffect(() => {
    fetchPayrolls();
  }, []);

  const fetchPayrolls = async () => {
    try {
      setLoading(true);
      const { data } = isAdminOrHR 
        ? await payrollService.getAllPayroll({ limit: 100 })
        : await payrollService.getMyPayslips();
      setPayrolls(data.data || []);
    } catch (error) {
      toast.error('Failed to load payroll data');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await payrollService.generatePayroll({
        month: Number(formData.month),
        year: Number(formData.year)
      });
      toast.success('Payroll generated successfully!');
      setOpenGenerateModal(false);
      fetchPayrolls();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Generation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleProcessPayroll = async (id) => {
    try {
      setActionLoading(true);
      await payrollService.processPayroll(id, { status: 'paid' });
      toast.success('Payroll marked as paid!');
      fetchPayrolls();
    } catch (error) {
      toast.error('Failed to process payroll');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    ...(isAdminOrHR ? [{ 
      field: 'employeeId', 
      headerName: 'Employee', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => {
        const emp = params.row.employeeId;
        return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
      }
    }] : []),
    { 
      field: 'period', 
      headerName: 'Period', 
      width: 120,
      renderCell: (params) => `${params.row.month}/${params.row.year}`
    },
    { 
      field: 'basicSalary', 
      headerName: 'Basic Salary', 
      width: 130,
      renderCell: (params) => `$${params.value?.toLocaleString()}`
    },
    { 
      field: 'netSalary', 
      headerName: 'Net Salary', 
      width: 130,
      renderCell: (params) => (
        <Typography fontWeight="bold" color="success.main">
          ${params.value?.toLocaleString()}
        </Typography>
      )
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 130,
      renderCell: (params) => {
        let color = 'default';
        if (params.value === 'draft') color = 'default';
        if (params.value === 'processed') color = 'primary';
        if (params.value === 'paid') color = 'success';
        return <Chip label={params.value} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    },
    ...(isAdminOrHR ? [{
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Tooltip title={params.row.status === 'paid' ? "Already Paid" : "Mark as Paid"}>
          <span>
            <IconButton 
              color="success" 
              onClick={() => handleProcessPayroll(params.row._id)}
              disabled={params.row.status === 'paid' || actionLoading}
            >
              <CheckCircleIcon />
            </IconButton>
          </span>
        </Tooltip>
      )
    }] : [{
      field: 'download',
      headerName: 'Payslip',
      width: 120,
      renderCell: () => (
        <Button size="small" variant="outlined" startIcon={<ReceiptLongIcon />}>
          View
        </Button>
      )
    }])
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#ec4899', color: 'white', display: 'flex' }}>
            <AccountBalanceWalletIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Payroll Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isAdminOrHR ? "Manage employee salaries, generate payrolls, and track payments." : "View your payslips and salary history."}
            </Typography>
          </Box>
        </Box>
        {isAdminOrHR && (
          <Button 
            variant="contained" 
            startIcon={<AddCardIcon />}
            onClick={() => setOpenGenerateModal(true)}
            sx={{ borderRadius: 2, bgcolor: '#ec4899', '&:hover': { bgcolor: '#db2777' } }}
          >
            Generate Payroll
          </Button>
        )}
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={payrolls}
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
              sorting: { sortModel: [{ field: 'period', sort: 'desc' }] }
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>

      {/* Generate Payroll Modal */}
      <Dialog open={openGenerateModal} onClose={() => setOpenGenerateModal(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle>Generate Monthly Payroll</DialogTitle>
        <form onSubmit={handleGeneratePayroll}>
          <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
              <TextField 
                required 
                type="number" 
                label="Month (1-12)" 
                InputProps={{ inputProps: { min: 1, max: 12 } }}
                value={formData.month} 
                onChange={(e) => setFormData({ ...formData, month: e.target.value })} 
              />
              <TextField 
                required 
                type="number" 
                label="Year" 
                InputProps={{ inputProps: { min: 2020, max: 2100 } }}
                value={formData.year} 
                onChange={(e) => setFormData({ ...formData, year: e.target.value })} 
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenGenerateModal(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={actionLoading} sx={{ bgcolor: '#ec4899', '&:hover': { bgcolor: '#db2777' } }}>
              {actionLoading ? <CircularProgress size={24} /> : 'Generate'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default PayrollDashboard;
