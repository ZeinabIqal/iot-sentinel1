import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { IoTLog } from '../types';

interface ChartsProps {
  data: IoTLog[];
}

const COLORS = {
  High: '#ef4444', // Red-500
  Medium: '#fbbf24', // Amber-400
  Low: '#22c55e', // Green-500
  Cyan: '#06b6d4',
  Purple: '#a855f7',
  Slate: '#334155'
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black/90 border border-cyan-500/50 p-3 shadow-lg rounded backdrop-blur-sm">
        <p className="text-cyan-400 font-mono text-xs mb-1">{label}</p>
        <p className="text-white font-bold text-sm">
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export const TrustTrendChart: React.FC<{ data: IoTLog[] }> = ({ data }) => {
  // Take last 20 data points for readability
  const chartData = data.slice(-20).map((d) => ({
    time: new Date(d.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: d.Trust_Score
  }));

  return (
    <div className="h-64 w-full">
      <h3 className="text-cyan-500 font-cyber text-sm mb-4">TRUST SCORE TELEMETRY</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="time" stroke="#64748b" tick={{fontSize: 10}} />
          <YAxis stroke="#64748b" domain={[0, 100]} tick={{fontSize: 10}} />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke={COLORS.Cyan} 
            strokeWidth={2} 
            dot={{ r: 2, fill: COLORS.Cyan }} 
            activeDot={{ r: 6, fill: COLORS.Purple }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export const RiskDistributionChart: React.FC<{ data: IoTLog[] }> = ({ data }) => {
  const distribution = data.reduce((acc, curr) => {
    acc[curr.Risk_Level] = (acc[curr.Risk_Level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = [
    { name: 'High', value: distribution.High || 0 },
    { name: 'Medium', value: distribution.Medium || 0 },
    { name: 'Low', value: distribution.Low || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="h-64 w-full">
      <h3 className="text-cyan-500 font-cyber text-sm mb-4">RISK STRATIFICATION</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
             verticalAlign="bottom" 
             height={36} 
             iconType="circle"
             wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const AttackFrequencyChart: React.FC<{ data: IoTLog[] }> = ({ data }) => {
  // Count High Risk events per Device Type
  const attackCounts = data.reduce((acc, curr) => {
    if (curr.Risk_Level === 'High') {
      acc[curr.Device_Type] = (acc[curr.Device_Type] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(attackCounts).map(([name, count]) => ({
    name,
    count: count as number
  })).sort((a, b) => b.count - a.count).slice(0, 5); // Top 5

  return (
    <div className="h-64 w-full">
      <h3 className="text-red-500 font-cyber text-sm mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"/> 
        ATTACK VECTORS (HIGH RISK)
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
          <XAxis type="number" stroke="#64748b" tick={{fontSize: 10}} allowDecimals={false} />
          <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} tick={{fontSize: 10}} />
          <Tooltip cursor={{fill: '#1e293b'}} content={<CustomTooltip />} />
          <Bar dataKey="count" fill={COLORS.High} radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};