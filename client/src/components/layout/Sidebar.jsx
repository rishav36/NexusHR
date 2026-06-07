import { useState } from 'react';
import { Box, List, ListItem, ListItemIcon, ListItemText, Typography, IconButton, Avatar, Chip, Tooltip, alpha } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import EventAvailableIcon from '@mui/icons-material/EventAvailableOutlined';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import StarIcon from '@mui/icons-material/StarOutlineRounded';
import EventNoteIcon from '@mui/icons-material/EventNoteOutlined';
import WorkIcon from '@mui/icons-material/WorkOutlineOutlined';
import SmartToyIcon from '@mui/icons-material/SmartToyOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutlined';
import DescriptionIcon from '@mui/icons-material/DescriptionOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonthOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';

const menuConfig = {
  admin: [
    { label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
    { label: 'Employees', icon: PeopleIcon, path: '/employees' },
    { label: 'Attendance', icon: EventAvailableIcon, path: '/attendance' },
    { label: 'Payroll', icon: AccountBalanceWalletIcon, path: '/payroll' },
    { label: 'Performance', icon: StarIcon, path: '/performance' },
    { label: 'Leave', icon: EventNoteIcon, path: '/leave' },
    { label: 'Recruitment', icon: WorkIcon, path: '/recruitment' },
    { label: 'AI Tools', icon: SmartToyIcon, path: '/recruitment/screening' },
    { label: 'Settings', icon: SettingsIcon, path: '/settings/profile' },
  ],
  senior_manager: [
    { label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
    { label: 'My Team', icon: GroupIcon, path: '/employees' },
    { label: 'Attendance', icon: EventAvailableIcon, path: '/attendance' },
    { label: 'Performance', icon: StarIcon, path: '/performance' },
    { label: 'Leave Approvals', icon: CheckCircleIcon, path: '/leave/approvals' },
    { label: 'Settings', icon: SettingsIcon, path: '/settings/profile' },
  ],
  hr_recruiter: [
    { label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
    { label: 'Employees', icon: PeopleIcon, path: '/employees' },
    { label: 'Recruitment', icon: WorkIcon, path: '/recruitment' },
    { label: 'AI Screening', icon: SmartToyIcon, path: '/recruitment/screening' },
    { label: 'Leave', icon: EventNoteIcon, path: '/leave' },
    { label: 'Settings', icon: SettingsIcon, path: '/settings/profile' },
  ],
  employee: [
    { label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
    { label: 'My Attendance', icon: EventAvailableIcon, path: '/attendance' },
    { label: 'My Payslips', icon: DescriptionIcon, path: '/payroll' },
    { label: 'My Performance', icon: StarIcon, path: '/performance' },
    { label: 'Apply Leave', icon: CalendarMonthIcon, path: '/leave' },
    { label: 'Settings', icon: SettingsIcon, path: '/settings/profile' },
  ],
};

const roleLabels = { admin: 'Admin', senior_manager: 'Manager', hr_recruiter: 'HR', employee: 'Employee' };
const roleColors = { admin: '#6366f1', senior_manager: '#ec4899', hr_recruiter: '#06b6d4', employee: '#10b981' };

const Sidebar = ({ collapsed, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const role = user?.role || 'employee';
  const menu = menuConfig[role] || menuConfig.employee;

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard' || location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <motion.div
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 1200,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(10, 14, 26, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          overflow: 'hidden',
        }}
      >
        {/* Logo */}
        <Box sx={{ p: collapsed ? 2 : 3, pt: 3, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between' }}>
          <AnimatePresence mode="wait">
            {!collapsed ? (
              <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 15px rgba(99,102,241,0.4)' }}>
                  N
                </Box>
                <Typography sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, fontSize: '1.3rem', background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 50%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  NexusHR
                </Typography>
              </motion.div>
            ) : (
              <motion.div key="mini" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 15px rgba(99,102,241,0.4)' }}>
                  N
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <IconButton size="small" onClick={onToggle} sx={{ color: 'text.secondary', '&:hover': { bgcolor: alpha('#6366f1', 0.1) } }}>
              <ChevronLeftIcon fontSize="small" />
            </IconButton>
          )}
        </Box>

        {/* Navigation */}
        <List sx={{ flex: 1, px: collapsed ? 1 : 2, py: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {menu.map((item) => {
            const active = isActive(item.path);
            return (
              <Tooltip key={item.path} title={collapsed ? item.label : ''} placement="right" arrow>
                <ListItem
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: '12px',
                    mb: 0.5,
                    px: collapsed ? 1.5 : 2,
                    py: 1.2,
                    cursor: 'pointer',
                    position: 'relative',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    transition: 'all 0.2s ease',
                    bgcolor: active ? alpha('#6366f1', 0.1) : 'transparent',
                    '&:hover': { bgcolor: active ? alpha('#6366f1', 0.15) : alpha('#fff', 0.03) },
                    '&::before': active ? {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: '20%',
                      bottom: '20%',
                      width: 3,
                      borderRadius: '0 4px 4px 0',
                      background: 'linear-gradient(180deg, #6366f1, #818cf8)',
                      boxShadow: '0 0 12px rgba(99,102,241,0.5)',
                    } : {},
                  }}
                >
                  <ListItemIcon sx={{ minWidth: collapsed ? 0 : 40, color: active ? '#818cf8' : '#64748b', transition: 'color 0.2s' }}>
                    <item.icon sx={{ fontSize: 22 }} />
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: active ? 600 : 400,
                        color: active ? '#f1f5f9' : '#94a3b8',
                      }}
                    />
                  )}
                </ListItem>
              </Tooltip>
            );
          })}
        </List>

        {/* Collapse button when collapsed */}
        {collapsed && (
          <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'center' }}>
            <IconButton size="small" onClick={onToggle} sx={{ color: 'text.secondary', '&:hover': { bgcolor: alpha('#6366f1', 0.1) } }}>
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        {/* User Info */}
        <Box
          sx={{
            p: collapsed ? 1.5 : 2,
            m: collapsed ? 1 : 2,
            mt: 0,
            borderRadius: '14px',
            bgcolor: alpha('#1e293b', 0.5),
            border: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 1.5, justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <Avatar
              src={user?.avatar}
              sx={{
                width: 36,
                height: 36,
                fontSize: '0.9rem',
                fontWeight: 600,
                bgcolor: alpha(roleColors[role], 0.2),
                color: roleColors[role],
                border: `2px solid ${alpha(roleColors[role], 0.3)}`,
              }}
            >
              {user?.name?.[0] || 'U'}
            </Avatar>
            {!collapsed && (
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.8rem' }}>
                  {user?.name || 'User'}
                </Typography>
                <Chip
                  label={roleLabels[role]}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    bgcolor: alpha(roleColors[role], 0.15),
                    color: roleColors[role],
                    border: `1px solid ${alpha(roleColors[role], 0.2)}`,
                    mt: 0.3,
                  }}
                />
              </Box>
            )}
            {!collapsed && (
              <IconButton size="small" onClick={logout} sx={{ color: '#64748b', '&:hover': { color: '#ef4444', bgcolor: alpha('#ef4444', 0.1) } }}>
                <LogoutIcon sx={{ fontSize: 18 }} />
              </IconButton>
            )}
          </Box>
        </Box>
      </Box>
    </motion.div>
  );
};

export default Sidebar;
