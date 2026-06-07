import { useState, useEffect } from 'react';
import { Grid, Card, CardContent, Box, Typography, Button, List, ListItem, ListItemIcon, ListItemText, Avatar, alpha, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import BusinessIcon from '@mui/icons-material/BusinessOutlined';
import EventAvailableIcon from '@mui/icons-material/EventAvailableOutlined';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import PersonAddIcon from '@mui/icons-material/PersonAddOutlined';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import WorkIcon from '@mui/icons-material/WorkOutlineOutlined';
import CircleIcon from '@mui/icons-material/Circle';
import StatsCard from '../../components/common/StatsCard';
import AreaChartComponent from '../../components/charts/AreaChartComponent';
import BarChartComponent from '../../components/charts/BarChartComponent';
import PieChartComponent from '../../components/charts/PieChartComponent';
import PageHeader from '../../components/common/PageHeader';
import dashboardService from '../../services/dashboardService';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const mockGrowth = [
  { name: 'Jan', employees: 120, hires: 15 }, { name: 'Feb', employees: 132, hires: 18 },
  { name: 'Mar', employees: 148, hires: 22 }, { name: 'Apr', employees: 155, hires: 12 },
  { name: 'May', employees: 168, hires: 20 }, { name: 'Jun', employees: 180, hires: 16 },
];
const mockPayroll = [
  { name: 'Jan', amount: 450000 }, { name: 'Feb', amount: 462000 }, { name: 'Mar', amount: 478000 },
  { name: 'Apr', amount: 485000 }, { name: 'May', amount: 498000 }, { name: 'Jun', amount: 512000 },
];
const mockDepts = [
  { name: 'Engineering', value: 45 }, { name: 'Marketing', value: 20 }, { name: 'Sales', value: 25 },
  { name: 'HR', value: 10 }, { name: 'Finance', value: 15 }, { name: 'Design', value: 12 },
];
const mockAttendance = [
  { name: 'Mon', present: 162, absent: 18 }, { name: 'Tue', present: 170, absent: 10 },
  { name: 'Wed', present: 165, absent: 15 }, { name: 'Thu', present: 158, absent: 22 },
  { name: 'Fri', present: 148, absent: 32 },
];
const mockActivities = [
  { id: 1, text: 'Sarah Johnson joined as Senior Developer', time: '2 hours ago', color: '#10b981' },
  { id: 2, text: 'Payroll processed for June 2026', time: '5 hours ago', color: '#6366f1' },
  { id: 3, text: 'New job posted: Product Designer', time: '1 day ago', color: '#06b6d4' },
  { id: 4, text: '3 leave requests pending approval', time: '1 day ago', color: '#f59e0b' },
  { id: 5, text: 'Performance reviews due this week', time: '2 days ago', color: '#ec4899' },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    dashboardService.getAdminDashboard()
      .then(res => setData(res.data?.data || res.data))
      .catch(() => {});
  }, []);

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <PageHeader title="Admin Dashboard" subtitle="Overview of your organization" />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={PeopleIcon} value={data?.totalEmployees || 180} label="Total Employees" trend="up" trendValue="+12%" color="#6366f1" delay={0} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={BusinessIcon} value={data?.departments || 8} label="Active Departments" trend="up" trendValue="+2" color="#ec4899" delay={1} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={EventAvailableIcon} value={data?.attendanceRate || '94.2%'} label="Attendance Rate" trend="up" trendValue="+3.1%" color="#10b981" delay={2} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={AccountBalanceWalletIcon} value={data?.totalPayroll || '₹5.12L'} label="Monthly Payroll" trend="down" trendValue="-2.4%" color="#06b6d4" delay={3} />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Employee Growth</Typography>
              <AreaChartComponent data={data?.growthData || mockGrowth} dataKey="employees" xKey="name" secondaryKey="hires" secondaryColor="#10b981" height={280} />
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} lg={4}>
          <motion.div variants={item}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>Department Distribution</Typography>
              <PieChartComponent data={data?.departmentData || mockDepts} height={280} innerRadius={55} outerRadius={90} />
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Monthly Payroll Trend</Typography>
              <BarChartComponent data={data?.payrollData || mockPayroll} dataKey="amount" xKey="name" height={280} />
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} lg={4}>
          <motion.div variants={item}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>This Week's Attendance</Typography>
              <AreaChartComponent data={data?.attendanceData || mockAttendance} dataKey="present" xKey="name" secondaryKey="absent" secondaryColor="#ef4444" color="#10b981" height={240} />
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Bottom Row */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Recent Activities</Typography>
              <List disablePadding>
                {mockActivities.map((activity) => (
                  <ListItem key={activity.id} sx={{ px: 0, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CircleIcon sx={{ fontSize: 10, color: activity.color }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={activity.text}
                      secondary={activity.time}
                      primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
                      secondaryTypographyProps={{ fontSize: '0.75rem', color: 'text.secondary' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} lg={5}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Quick Actions</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  { label: 'Add New Employee', icon: PersonAddIcon, color: '#6366f1', path: '/employees' },
                  { label: 'Generate Payroll', icon: PaymentsIcon, color: '#10b981', path: '/payroll' },
                  { label: 'Post New Job', icon: WorkIcon, color: '#ec4899', path: '/recruitment' },
                ].map((action) => (
                  <motion.div key={action.label} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      fullWidth
                      onClick={() => navigate(action.path)}
                      sx={{
                        justifyContent: 'flex-start',
                        p: 2,
                        borderRadius: '12px',
                        bgcolor: alpha(action.color, 0.08),
                        border: `1px solid ${alpha(action.color, 0.15)}`,
                        color: action.color,
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': { bgcolor: alpha(action.color, 0.15) },
                      }}
                      startIcon={<action.icon />}
                    >
                      {action.label}
                    </Button>
                  </motion.div>
                ))}
              </Box>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default AdminDashboard;
