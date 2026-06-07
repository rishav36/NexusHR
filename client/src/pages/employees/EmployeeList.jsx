import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Button, Chip, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, MenuItem, CircularProgress
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import toast from 'react-hot-toast';
import employeeService from '../../services/employeeService';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: 'Engineering',
    designation: '',
    role: 'employee',
    salary: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const { data } = await employeeService.getEmployees({ limit: 100 });
      setEmployees(data.data || []);
    } catch (error) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await employeeService.createEmployee({
        ...formData,
        salary: Number(formData.salary)
      });
      toast.success('Employee added successfully');
      setOpenAddModal(false);
      fetchEmployees();
      setFormData({
        firstName: '', lastName: '', email: '', department: 'Engineering', designation: '', role: 'employee', salary: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { 
      field: 'name', 
      headerName: 'Name', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => `${params.row.firstName} ${params.row.lastName}`
    },
    { field: 'email', headerName: 'Email', flex: 1.5, minWidth: 200 },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 150,
      renderCell: (params) => (
        <Chip label={params.value} size="small" sx={{ bgcolor: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', fontWeight: 600 }} />
      )
    },
    { field: 'designation', headerName: 'Designation', flex: 1, minWidth: 150 },
    { 
      field: 'role', 
      headerName: 'Role', 
      width: 130,
      renderCell: (params) => {
        const role = params.row.userId?.role || 'employee';
        let color = 'default';
        if (role === 'admin') color = 'error';
        if (role === 'senior_manager') color = 'warning';
        if (role === 'hr_recruiter') color = 'info';
        if (role === 'employee') color = 'success';
        return <Chip label={role.replace('_', ' ')} size="small" color={color} sx={{ textTransform: 'capitalize' }} />;
      }
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value || 'Active'} 
          size="small" 
          color={params.value === 'inactive' ? 'default' : 'success'} 
          variant="outlined" 
        />
      )
    }
  ];

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.05))', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#10b981', color: 'white', display: 'flex' }}>
            <GroupIcon />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary' }}>
              Employee Directory
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your workforce, roles, and departmental access.
            </Typography>
          </Box>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<PersonAddIcon />}
          onClick={() => setOpenAddModal(true)}
          sx={{ borderRadius: 2, bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
        >
          Add Employee
        </Button>
      </Paper>

      {/* Main Content */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={employees}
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
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>

      {/* Add Employee Modal */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', border: '1px solid rgba(255,255,255,0.1)' } }}>
        <DialogTitle>Add New Employee</DialogTitle>
        <form onSubmit={handleAddEmployee}>
          <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField required label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} size="small" />
              <TextField required label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} size="small" />
              <TextField required label="Email" type="email" name="email" value={formData.email} onChange={handleChange} sx={{ gridColumn: 'span 2' }} size="small" />
              <TextField select label="Department" name="department" value={formData.department} onChange={handleChange} size="small">
                {['Engineering', 'HR', 'Marketing', 'Sales', 'Finance', 'Design'].map(d => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </TextField>
              <TextField required label="Designation" name="designation" value={formData.designation} onChange={handleChange} size="small" />
              <TextField select label="Role" name="role" value={formData.role} onChange={handleChange} size="small">
                <MenuItem value="employee">Employee</MenuItem>
                <MenuItem value="hr_recruiter">HR Recruiter</MenuItem>
                <MenuItem value="senior_manager">Senior Manager</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
              <TextField required label="Salary (Annual)" type="number" name="salary" value={formData.salary} onChange={handleChange} size="small" />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenAddModal(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>
              {loading ? <CircularProgress size={24} /> : 'Save Employee'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

    </Box>
  );
};

export default EmployeeList;
