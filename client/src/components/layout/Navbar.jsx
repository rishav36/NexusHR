import { useState } from 'react';
import { Box, Typography, IconButton, Badge, Avatar, Menu, MenuItem, ListItemIcon, TextField, InputAdornment, alpha, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { motion } from 'framer-motion';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/employees/add': 'Add Employee',
  '/attendance': 'Attendance',
  '/attendance/report': 'Attendance Report',
  '/payroll': 'Payroll',
  '/performance': 'Performance',
  '/performance/review': 'Performance Review',
  '/leave': 'Leave Management',
  '/leave/approvals': 'Leave Approvals',
  '/leave/calendar': 'Leave Calendar',
  '/recruitment': 'Recruitment',
  '/recruitment/screening': 'AI Screening',
  '/settings/profile': 'Profile Settings',
};

const Navbar = ({ sidebarWidth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications() || {};
  const [anchorEl, setAnchorEl] = useState(null);

  const getTitle = () => {
    for (const [path, title] of Object.entries(routeTitles)) {
      if (location.pathname === path || (path !== '/' && location.pathname.startsWith(path))) return title;
    }
    return 'Dashboard';
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: sidebarWidth,
        right: 0,
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 4,
        background: 'rgba(10, 14, 26, 0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 1100,
        transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>{getTitle()}</Typography>
      </motion.div>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* Search */}
        <TextField
          size="small"
          placeholder="Search anything..."
          sx={{
            width: 260,
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: alpha('#1e293b', 0.5),
              '& fieldset': { borderColor: 'rgba(255,255,255,0.06)' },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
        />

        {/* Notifications */}
        <IconButton sx={{ color: 'text.secondary', '&:hover': { bgcolor: alpha('#6366f1', 0.1) } }}>
          <Badge
            badgeContent={unreadCount || 0}
            sx={{
              '& .MuiBadge-badge': {
                bgcolor: '#ef4444',
                color: '#fff',
                fontSize: '0.65rem',
                fontWeight: 700,
                minWidth: 18,
                height: 18,
                animation: unreadCount > 0 ? 'pulse 2s infinite' : 'none',
              },
            }}
          >
            <NotificationsNoneIcon />
          </Badge>
        </IconButton>

        {/* User Menu */}
        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
          <Avatar
            src={user?.avatar}
            sx={{
              width: 38,
              height: 38,
              fontSize: '0.9rem',
              fontWeight: 600,
              bgcolor: alpha('#6366f1', 0.2),
              color: '#818cf8',
              border: '2px solid rgba(99,102,241,0.3)',
              transition: 'all 0.2s',
              '&:hover': { borderColor: '#6366f1' },
            }}
          >
            {user?.name?.[0] || 'U'}
          </Avatar>
        </IconButton>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }} sx={{ mt: 1 }}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{user?.name}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{user?.email}</Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/settings/profile'); }}>
            <ListItemIcon><PersonOutlineIcon sx={{ fontSize: 20 }} /></ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/settings/profile'); }}>
            <ListItemIcon><SettingsOutlinedIcon sx={{ fontSize: 20 }} /></ListItemIcon>
            Settings
          </MenuItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
          <MenuItem onClick={() => { setAnchorEl(null); logout(); navigate('/login'); }} sx={{ color: '#ef4444' }}>
            <ListItemIcon><LogoutOutlinedIcon sx={{ fontSize: 20, color: '#ef4444' }} /></ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default Navbar;
