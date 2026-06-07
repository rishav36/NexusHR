import { Card, CardContent, Box, Typography, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const StatsCard = ({ icon: Icon, value, label, trend, trendValue, color = '#6366f1', delay = 0 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0;
  const prefix = typeof value === 'string' ? value.match(/^[^0-9]*/)?.[0] || '' : '';
  const suffix = typeof value === 'string' ? value.match(/[^0-9.]*$/)?.[0] || '' : '';

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const step = numericValue / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= numericValue) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [numericValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card sx={{ position: 'relative', overflow: 'hidden', height: '100%' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, fontWeight: 500, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {label}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}>
                {prefix}{typeof numericValue === 'number' && numericValue % 1 !== 0 ? displayValue.toFixed(1) : displayValue.toLocaleString()}{suffix}
              </Typography>
              {(trend || trendValue) && (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, gap: 0.5 }}>
                  {trend === 'up' ? (
                    <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
                  ) : (
                    <TrendingDownIcon sx={{ fontSize: 16, color: 'error.main' }} />
                  )}
                  <Typography variant="caption" sx={{ color: trend === 'up' ? 'success.main' : 'error.main', fontWeight: 600 }}>
                    {trendValue}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', ml: 0.5 }}>
                    vs last month
                  </Typography>
                </Box>
              )}
            </Box>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${alpha(color, 0.2)} 0%, ${alpha(color, 0.1)} 100%)`,
                border: `1px solid ${alpha(color, 0.2)}`,
              }}
            >
              {Icon && <Icon sx={{ fontSize: 26, color }} />}
            </Box>
          </Box>
        </CardContent>
        {/* Decorative gradient line at bottom */}
        <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${alpha(color, 0.3)})` }} />
      </Card>
    </motion.div>
  );
};

export default StatsCard;
