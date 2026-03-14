import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card } from '../../components/ui/Layout';
import { SlaveData, GlobalConfig } from '../../types/modbus';

interface TrendChartsProps {
  slave: SlaveData;
  config: GlobalConfig;
}

export const TrendCharts = ({ slave, config }: TrendChartsProps) => {
  const [data, setData] = useState<{ time: string; latency: number; errorRate: number }[]>([]);

  useEffect(() => {
    if (!slave.simulationRunning) return;

    const interval = setInterval(() => {
      const now = new Date().toLocaleTimeString();
      
      // Simulate latency based on stress config
      let baseLatency = 20;
      if (config.stress.enabled) {
        if (config.stress.jitterType === 'uniform') {
          baseLatency += Math.random() * (config.stress.jitterMax - config.stress.jitterMin) + config.stress.jitterMin;
        } else {
          baseLatency += Math.sin(Date.now() / 1000) * config.stress.jitterMax;
        }
      }
      
      // Simulate error rate based on stress config
      let errorRate = 0;
      if (config.stress.enabled) {
        errorRate = Math.random() * (config.stress.packetLossChance / 100);
      }
      if (config.error.enabled) {
        errorRate += 0.1; // Add baseline error if error simulation is enabled
      }

      setData(prev => {
        const newData = [...prev, { time: now, latency: Math.max(0, baseLatency), errorRate: Math.min(1, errorRate) }];
        return newData.slice(-20); // Keep last 20 points
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [slave.simulationRunning, config.stress, config.error]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card title="延迟趋势 (Latency)" subtitle="实时波动曲线 (ms)">
        {data.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" fontSize={10} />
                <YAxis stroke="#666" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none' }} />
                <Line type="monotone" dataKey="latency" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-zinc-500 text-sm">
            等待仿真数据...
          </div>
        )}
      </Card>
      <Card title="错误率趋势 (Error Rate)" subtitle="实时堆叠图">
        {data.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" stroke="#666" fontSize={10} />
                <YAxis stroke="#666" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none' }} />
                <Area type="monotone" dataKey="errorRate" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-zinc-500 text-sm">
            等待仿真数据...
          </div>
        )}
      </Card>
    </div>
  );
};
