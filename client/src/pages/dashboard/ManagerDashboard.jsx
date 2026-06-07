import { useState, useEffect } from 'react';
import { Grid, Card, CardContent, Box, Typography, Button, Avatar, LinearProgress, Chip, alpha, List, ListItem, ListItemAvatar, ListItemText, IconButton } from '@mui/material';
import { motion } from 'framer-motion';
import StatsCard from '../../components/common/StatsCard';
import PieChartComponent from '../../components/charts/PieChartComponent';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import StarIcon from '@mui/icons-material/StarOutlineRounded';
import PendingIcon from '@mui/icons-material/PendingOutlined';
import EventAvailableIcon from '@mui/icons-material/EventAvailableOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import dashboardService from '../../services/dashboardService';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const mockAttendance = [
  { name: 'Present', value: 42 }, { name: 'Absent', value: 3 }, { name: 'On Leave', value: 5 },
];
const mockLeaves = [
  { id: 1, name: 'Ravi Kumar', avatar: '', type: 'Sick Leave', from: '2026-06-10', to: '2026-06-11', reason: 'Feeling unwell' },
  { id: 2, name: 'Priya Sharma', avatar: '', type: 'Casual Leave', from: '2026-06-12', to: '2026-06-12', reason: 'Personal work' },
  { id: 3, name: 'Amit Verma', avatar: '', type: 'Earned Leave', from: '2026-06-15', to: '2026-06-19', reason: 'Family vacation' },
];
const mockLeaderboard = [
  { id: 1, name: 'Ananya Patel', score: 4.8, department: 'Engineering', avatar: '' },
  { id: 2, name: 'Rahul Singh', score: 4.6, department: 'Marketing', avatar: '' },
  { id: 3, name: 'Sneha Gupta', score: 4.5, department: 'Design', avatar: '' },
  { id: 4, name: 'Vikram Reddy', score: 4.3, department: 'Engineering', avatar: '' },
  { id: 5, name: 'Meera Joshi', score: 4.2, department: 'Sales', avatar: '' },
];

const ManagerDashboard = () => {
  const [data, setData] = useState(null);
  useEffect(() => { dashboardService.getManagerDashboard().then(r => setData(r.data?.data || r.data)).catch(() => {}); }, []);

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <PageHeader title="Manager Dashboard" subtitle="Your team at a glance" />

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={GroupIcon} value={data?.teamSize || 50} label="Team Size" trend="up" trendValue="+3" color="#6366f1" delay={0} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={StarIcon} value={data?.avgPerformance || '4.2'} label="Avg Performance" trend="up" trendValue="+0.3" color="#ec4899" delay={1} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={PendingIcon} value={data?.pendingReviews || 8} label="Pending Reviews" color="#f59e0b" delay={2} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={EventAvailableIcon} value={data?.attendance || '92%'} label="Attendance %" trend="up" trendValue="+1.5%" color="#10b981" delay={3} />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={4}>
          <motion.div variants={item}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>Team Attendance</Typography>
              <PieChartComponent data={mockAttendance} height={260} innerRadius={50} outerRadius={85} colors={['#10b981', '#ef4444', '#06b6d4']} />
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} lg={8}>
          <motion.div variants={item}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Pending Leave Approvals</Typography>
              <List disablePadding>
                {mockLeaves.map((leave) => (
                  <ListItem
                    key={leave.id}
                    sx={{
                      px: 2, py: 1.5, mb: 1, borderRadius: 2,
                      bgcolor: alpha('#1e293b', 0.4), border: '1px solid rgba(255,255,255,0.04)',
                    }}
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton size="small" sx={{ color: '#10b981', bgcolor: alpha('#10b981', 0.1), '&:hover': { bgcolor: alpha('#10b981', 0.2) } }}>
                          <CheckCircleIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" sx={{ color: '#ef4444', bgcolor: alpha('#ef4444', 0.1), '&:hover': { bgcolor: alpha('#ef4444', 0.2) } }}>
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: alpha('#6366f1', 0.2), color: '#818cf8', width: 38, height: 38, fontSize: '0.85rem' }}>
                        {leave.name[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Typography variant="body2" fontWeight={600}>{leave.name}</Typography><Chip label={leave.type} size="small" sx={{ height: 22, fontSize: '0.7rem', bgcolor: alpha('#06b6d4', 0.1), color: '#06b6d4' }} /></Box>}
                      secondary={`${leave.from} → ${leave.to} • ${leave.reason}`}
                      secondaryTypographyProps={{ fontSize: '0.75rem', color: 'text.secondary' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Team Performance Leaderboard</Typography>
              {mockLeaderboard.map((member, idx) => (
                <Box key={member.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, mb: 1, borderRadius: 2, bgcolor: idx === 0 ? alpha('#f59e0b', 0.05) : 'transparent', border: idx === 0 ? `1px solid ${alpha('#f59e0b', 0.15)}` : '1px solid transparent' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: idx < 3 ? '#f59e0b' : 'text.secondary', width: 24 }}>
                    #{idx + 1}
                  </Typography>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: alpha('#6366f1', 0.2), color: '#818cf8', fontSize: '0.85rem' }}>
                    {member.name[0]}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{member.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{member.department}</Typography>
                  </Box>
                  <Box sx={{ width: 120 }}>
                    <LinearProgress variant="determinate" value={(member.score / 5) * 100} sx={{ height: 6, borderRadius: 3, bgcolor: alpha('#6366f1', 0.1), '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, #6366f1, #818cf8)` } }} />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#818cf8', minWidth: 32, textAlign: 'right' }}>
                    {member.score}
                  </Typography>
                </Box>
              ))}
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default ManagerDashboard;
