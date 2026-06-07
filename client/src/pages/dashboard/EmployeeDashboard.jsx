import React from 'react';
import { Box, Grid, Typography, Card, CardContent, Divider, Avatar, List, ListItem, ListItemAvatar, ListItemText } from '@mui/material';
import { motion } from 'framer-motion';
import { 
  AccessTime, 
  DateRange, 
  TrendingUp, 
  AttachMoney,
  CheckCircle,
  EventNote
} from '@mui/icons-material';
import StatsCard from '../../components/common/StatsCard';
import RadarChartComponent from '../../components/charts/RadarChartComponent';
import { useAuth } from '../../context/AuthContext';
import dayjs from 'dayjs';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const today = dayjs().format('dddd, D MMMM YYYY');

  // Mock data for radar chart
  const performanceData = [
    { subject: 'Productivity', A: 85, fullMark: 100 },
    { subject: 'Quality', A: 90, fullMark: 100 },
    { subject: 'Teamwork', A: 80, fullMark: 100 },
    { subject: 'Communication', A: 95, fullMark: 100 },
    { subject: 'Leadership', A: 70, fullMark: 100 },
  ];

  const recentNotifications = [
    { id: 1, text: 'Your leave request has been approved', date: '2 hours ago', icon: <CheckCircle color="success" /> },
    { id: 2, text: 'New payslip available for May', date: '1 day ago', icon: <AttachMoney color="primary" /> },
    { id: 3, text: 'Team meeting at 3 PM', date: '2 days ago', icon: <EventNote color="info" /> },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300 } }
  };

  return (
    <Box component={motion.div} variants={containerVariants} initial="hidden" animate="show" sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Welcome back, {user?.name?.split(' ')[0] || 'Employee'}! 👋
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {today}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', p: 2, borderRadius: 3, background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          <Typography variant="h6" color="primary">09:00 AM</Typography>
          <Typography variant="body2" color="text.secondary">Current Check-in</Typography>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <StatsCard label="Present Days" value="20" icon={AccessTime} color="#10b981" trend="up" trendValue="+5" />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <StatsCard label="Leave Balance" value="12" icon={DateRange} color="#f59e0b" />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <StatsCard label="Performance" value="4.2/5" icon={TrendingUp} color="#6366f1" trend="up" trendValue="+2" />
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <StatsCard label="Last Salary" value="₹85,000" icon={AttachMoney} color="#ec4899" />
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <motion.div variants={itemVariants}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Performance Overview</Typography>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ height: 350, display: 'flex', justifyContent: 'center' }}>
                  <RadarChartComponent data={performanceData} />
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} md={4}>
          <motion.div variants={itemVariants}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recent Updates</Typography>
                <Divider sx={{ mb: 2 }} />
                <List>
                  {recentNotifications.map((note) => (
                    <ListItem key={note.id} alignItems="flex-start" sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.05)' }}>
                          {note.icon}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={note.text}
                        secondary={note.date}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeDashboard;
