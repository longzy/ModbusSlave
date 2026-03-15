import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { ResponsiveContainer, LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Card } from '../../../components/ui/Layout';
import { DataType } from '../../../utils/modbusUtils';

interface TrendChartSectionProps {
  watchedAddresses: number[];
  history: Record<number, { time: string, value: number }[]>;
  dataType: DataType;
  onClear: () => void;
}

export const TrendChartSection = ({ 
  watchedAddresses, 
  history, 
  dataType, 
  onClear 
}: TrendChartSectionProps) => {
  if (watchedAddresses.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <Card 
          title={`实时趋势: 多地址对比`} 
          subtitle={`数据类型: ${dataType} | 监控点数: ${watchedAddresses.length}`}
          action={
            <button onClick={onClear} className="p-1 hover:bg-muted rounded">
              <X size={16} className="text-muted-foreground" />
            </button>
          }
        >
          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ReLineChart data={
                // Merge history data from all watched addresses into a single array based on time
                (Object.values(history) as { time: string, value: number }[][]).reduce((acc: any[], curr) => {
                  curr.forEach(point => {
                    const existing = acc.find(p => p.time === point.time);
                    if (existing) {
                      // Find which address this value belongs to
                      const addr = Object.keys(history).find(k => history[Number(k)].some(p => p.time === point.time && p.value === point.value));
                      if (addr) existing[addr] = point.value;
                    } else {
                      const addr = Object.keys(history).find(k => history[Number(k)].some(p => p.time === point.time && p.value === point.value));
                      if (addr) acc.push({ time: point.time, [addr]: point.value });
                    }
                  });
                  return acc.sort((a, b) => a.time.localeCompare(b.time));
                }, [])
              }>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="var(--muted-foreground)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  allowDuplicatedCategory={false}
                />
                <YAxis 
                  stroke="var(--muted-foreground)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  domain={['auto', 'auto']}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '12px', color: 'var(--popover-foreground)' }}
                  labelStyle={{ color: 'var(--muted-foreground)', fontSize: '10px', marginBottom: '4px' }}
                />
                {watchedAddresses.map((addr, index) => {
                  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
                  const color = colors[index % colors.length];
                  return (
                    <Line 
                      key={addr}
                      type="monotone" 
                      dataKey={addr.toString()} 
                      name={`地址 ${addr}`}
                      stroke={color} 
                      strokeWidth={2} 
                      dot={{ r: 3, fill: color, strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                      animationDuration={300}
                      connectNulls={true}
                    />
                  );
                })}
              </ReLineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};
