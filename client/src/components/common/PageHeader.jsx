import { Box, Typography, Breadcrumbs, Link, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const PageHeader = ({ title, subtitle, breadcrumbs = [], actions, children }) => (
  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
    <Box sx={{ mb: 4 }}>
      {breadcrumbs.length > 0 && (
        <Breadcrumbs separator={<NavigateNextIcon sx={{ fontSize: 16, color: 'text.secondary' }} />} sx={{ mb: 1.5 }}>
          {breadcrumbs.map((bc, i) => (
            bc.path ? (
              <Link key={i} component={RouterLink} to={bc.path} sx={{ color: 'text.secondary', textDecoration: 'none', fontSize: '0.85rem', '&:hover': { color: 'primary.main' } }}>
                {bc.label}
              </Link>
            ) : (
              <Typography key={i} sx={{ color: 'text.primary', fontSize: '0.85rem', fontWeight: 500 }}>
                {bc.label}
              </Typography>
            )
          ))}
        </Breadcrumbs>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: subtitle ? 0.5 : 0 }}>{title}</Typography>
          {subtitle && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{subtitle}</Typography>}
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          {actions}
          {children}
        </Box>
      </Box>
    </Box>
  </motion.div>
);

export default PageHeader;
