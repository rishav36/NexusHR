import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Box, Typography } from '@mui/material';

const COLORS = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#f472b6', '#818cf8', '#34d399', '#fbbf24'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <Box sx={{ bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <Typography variant="body2" sx={{ color: payload[0].payload?.fill || '#f1f5f9', fontWeight: 600 }}>
          {payload[0].name}: {payload[0].value?.toLocaleString()}
        </Typography>
      </Box>
    );
  }
  return null;
};

const CustomLegend = ({ payload }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'center', mt: 1 }}>
    {payload?.map((entry, i) => (
      <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
        <Typography variant="caption" sx={{ color: '#94a3b8' }}>{entry.value}</Typography>
      </Box>
    ))}
  </Box>
);

const PieChartComponent = ({ data = [], dataKey = 'value', nameKey = 'name', title, centerText, colors = COLORS, height = 300, innerRadius = 60, outerRadius = 95 }) => {
  const total = data.reduce((sum, d) => sum + (d[dataKey] || 0), 0);

  return (
    <Box>
      {title && <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>{title}</Typography>}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="45%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            animationDuration={1500}
            animationBegin={200}
            stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={<CustomLegend />} />
          {(centerText || total > 0) && (
            <text x="50%" y="45%" textAnchor="middle" dominantBaseline="middle" fill="#f1f5f9">
              <tspan x="50%" dy="-8" fontSize="22" fontWeight="700" fontFamily="Plus Jakarta Sans">{centerText || total.toLocaleString()}</tspan>
              <tspan x="50%" dy="22" fontSize="11" fill="#94a3b8">Total</tspan>
            </text>
          )}
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default PieChartComponent;
