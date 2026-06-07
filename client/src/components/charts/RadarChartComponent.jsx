import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Box, Typography, alpha } from '@mui/material';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <Box sx={{ bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {payload[0].payload?.subject || payload[0].name}: {payload[0].value}
        </Typography>
      </Box>
    );
  }
  return null;
};

const RadarChartComponent = ({ data = [], dataKey = 'value', subjectKey = 'subject', title, color = '#6366f1', height = 300, max = 5 }) => (
  <Box>
    {title && <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>{title}</Typography>}
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
        <PolarGrid stroke="rgba(255,255,255,0.08)" />
        <PolarAngleAxis dataKey={subjectKey} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <PolarRadiusAxis angle={90} domain={[0, max]} tick={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Radar
          name="Score"
          dataKey={dataKey}
          stroke={color}
          fill={color}
          fillOpacity={0.2}
          strokeWidth={2}
          animationDuration={1500}
          dot={{ r: 4, fill: color, strokeWidth: 0 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  </Box>
);

export default RadarChartComponent;
