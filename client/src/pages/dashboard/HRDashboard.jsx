import { useState, useEffect } from 'react';
import { Grid, Card, Box, Typography, Button, LinearProgress, Chip, Avatar, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import StatsCard from '../../components/common/StatsCard';
import BarChartComponent from '../../components/charts/BarChartComponent';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import WorkIcon from '@mui/icons-material/WorkOutlineOutlined';
import DescriptionIcon from '@mui/icons-material/DescriptionOutlined';
import SmartToyIcon from '@mui/icons-material/SmartToyOutlined';
import EventIcon from '@mui/icons-material/EventOutlined';
import AddIcon from '@mui/icons-material/Add';
import dashboardService from '../../services/dashboardService';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const mockPipeline = [
  { stage: 'Applied', count: 45, color: '#6366f1' },
  { stage: 'Screened', count: 28, color: '#818cf8' },
  { stage: 'Interview', count: 15, color: '#06b6d4' },
  { stage: 'Offered', count: 6, color: '#10b981' },
  { stage: 'Hired', count: 3, color: '#f59e0b' },
];

const mockApplications = [
  { id: 1, name: 'Arjun Mehta', role: 'Senior Developer', score: 92, status: 'shortlisted' },
  { id: 2, name: 'Kavita Rao', role: 'Product Designer', score: 87, status: 'screening' },
  { id: 3, name: 'Deepak Sharma', role: 'Senior Developer', score: 78, status: 'screening' },
  { id: 4, name: 'Nisha Patel', role: 'Marketing Manager', score: 71, status: 'pending' },
  { id: 5, name: 'Rohit Jain', role: 'Senior Developer', score: 65, status: 'pending' },
];

const HRDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  useEffect(() => { dashboardService.getHRDashboard().then(r => setData(r.data?.data || r.data)).catch(() => {}); }, []);

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <PageHeader title="HR Dashboard" subtitle="Recruitment & talent management overview">
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/recruitment')}>Post Job</Button>
      </PageHeader>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={WorkIcon} value={data?.openPositions || 12} label="Open Positions" trend="up" trendValue="+4" color="#6366f1" delay={0} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={DescriptionIcon} value={data?.totalApplications || 156} label="Total Applications" trend="up" trendValue="+28" color="#ec4899" delay={1} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={SmartToyIcon} value={data?.aiScreened || 89} label="AI Screened" color="#06b6d4" delay={2} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard icon={EventIcon} value={data?.interviews || 8} label="Interviews Scheduled" color="#10b981" delay={3} />
        </Grid>
      </Grid>

      {/* Recruitment Pipeline */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Recruitment Pipeline</Typography>
              <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
                {mockPipeline.map((stage, i) => (
                  <motion.div key={stage.stage} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 * i }} style={{ flex: 1, minWidth: 140 }}>
                    <Box sx={{
                      p: 3, borderRadius: 3, textAlign: 'center',
                      bgcolor: alpha(stage.color, 0.08),
                      border: `1px solid ${alpha(stage.color, 0.2)}`,
                      position: 'relative',
                    }}>
                      <Typography variant="h3" sx={{ fontWeight: 800, color: stage.color, mb: 0.5 }}>{stage.count}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>{stage.stage}</Typography>
                      {i < mockPipeline.length - 1 && (
                        <Box sx={{ position: 'absolute', right: -16, top: '50%', transform: 'translateY(-50%)', color: 'text.secondary', fontSize: '1.2rem' }}>→</Box>
                      )}
                    </Box>
                  </motion.div>
                ))}
              </Box>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Recent Applications */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <motion.div variants={item}>
            <Card sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Applications</Typography>
                <Button size="small" onClick={() => navigate('/recruitment')}>View All</Button>
              </Box>
              {mockApplications.map((app) => (
                <Box key={app.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, mb: 1, borderRadius: 2, bgcolor: alpha('#1e293b', 0.3), border: '1px solid rgba(255,255,255,0.04)' }}>
                  <Avatar sx={{ width: 38, height: 38, bgcolor: alpha('#6366f1', 0.2), color: '#818cf8', fontSize: '0.85rem' }}>{app.name[0]}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{app.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{app.role}</Typography>
                  </Box>
                  <Box sx={{ width: 100 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">AI Score</Typography>
                      <Typography variant="caption" fontWeight={600} sx={{ color: app.score >= 80 ? '#10b981' : app.score >= 60 ? '#f59e0b' : '#ef4444' }}>{app.score}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={app.score} sx={{ height: 5, borderRadius: 3, bgcolor: alpha('#6366f1', 0.1), '& .MuiLinearProgress-bar': { bgcolor: app.score >= 80 ? '#10b981' : app.score >= 60 ? '#f59e0b' : '#ef4444' } }} />
                  </Box>
                  <StatusBadge status={app.status} />
                </Box>
              ))}
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} lg={5}>
          <motion.div variants={item}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Applications by Role</Typography>
              <BarChartComponent
                data={[
                  { name: 'Developer', value: 45 }, { name: 'Designer', value: 22 },
                  { name: 'Manager', value: 18 }, { name: 'Analyst', value: 28 }, { name: 'Marketing', value: 15 },
                ]}
                height={280}
                colors={['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b']}
              />
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default HRDashboard;
