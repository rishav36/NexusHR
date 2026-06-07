import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Box, Typography } from '@mui/material';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box sx={{ bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5 }}>{label}</Typography>
        {payload.map((p, i) => (
          <Typography key={i} variant="body2" sx={{ color: p.color || p.fill, fontWeight: 600 }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
          </Typography>
        ))}
      </Box>
    );
  }
  return null;
};

const defaultColors = ['#6366f1', '#818cf8', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#f472b6'];

const BarChartComponent = ({ data = [], dataKey = 'value', xKey = 'name', title, color = '#6366f1', colors, height = 300, barSize = 24, secondaryKey, secondaryColor = '#ec4899' }) => (
  <Box>
    {title && <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>{title}</Typography>}
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }} barSize={barSize}>
        <defs>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={1} />
            <stop offset="100%" stopColor={color} stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradient2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity={1} />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey={xKey} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} tickLine={false} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
        <Bar dataKey={dataKey} fill="url(#barGradient)" radius={[6, 6, 0, 0]} animationDuration={1500}>
          {colors && data.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length] || defaultColors[i % defaultColors.length]} />
          ))}
        </Bar>
        {secondaryKey && (
          <Bar dataKey={secondaryKey} fill="url(#barGradient2)" radius={[6, 6, 0, 0]} animationDuration={1500} />
        )}
      </BarChart>
    </ResponsiveContainer>
  </Box>
);

export default BarChartComponent;
