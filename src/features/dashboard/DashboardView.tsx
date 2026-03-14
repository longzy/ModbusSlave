import React from 'react';
import { motion } from 'motion/react';
import { Activity, Play, Database } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { SlaveData, GlobalConfig } from '../../types/modbus';
import { TrendCharts } from './TrendCharts';

export const DashboardView = ({ slave, config }: { slave: SlaveData, config: GlobalConfig }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="space-y-8"
  >
    <header>
      <div className="flex items-center gap-3 mb-1">
        <h2 className="text-3xl font-bold tracking-tight">{slave.name}</h2>
        <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/20">单元 ID: {slave.unitId}</span>
      </div>
      <p className="text-zinc-500">实时监控该从站实例的运行状态。</p>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card title="设备状态" subtitle="连通性检查">
        <div className="text-4xl font-light tracking-tighter text-emerald-400">在线</div>
        <div className="mt-4 flex items-center gap-2 text-zinc-500 text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          准备就绪
        </div>
      </Card>
      <Card title="仿真规则" subtitle="当前激活逻辑数">
        <div className="text-4xl font-light tracking-tighter">{slave.simulationRules.length}</div>
        <div className="mt-4 flex items-center gap-2 text-zinc-500 text-xs">
          <Play size={12} />
          {slave.simulationRunning ? '引擎运行中' : '引擎已暂停'}
        </div>
      </Card>
      <Card title="内存使用" subtitle="数据存储分配">
        <div className="text-4xl font-light tracking-tighter">2.0 KB</div>
        <div className="mt-4 flex items-center gap-2 text-zinc-500 text-xs">
          <Database size={12} />
          1000 寄存器 + 1000 线圈
        </div>
      </Card>
    </div>

    <Card title="快速统计" subtitle="寄存器分布情况">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '保持寄存器', val: 1000 },
          { label: '输入寄存器', val: 0 },
          { label: '线圈', val: 1000 },
          { label: '离散输入', val: 0 },
        ].map(stat => (
          <div key={stat.label} className="p-4 bg-black/40 rounded-xl border border-zinc-800/50">
            <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">{stat.label}</p>
            <p className="text-xl font-bold">{stat.val}</p>
          </div>
        ))}
      </div>
    </Card>

    {slave.tags?.length > 0 && (
      <Card title="别名映射 (Tags)" subtitle="已定义的关键点位">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {slave.tags.slice(0, 6).map(tag => (
            <div key={tag.id} className="flex items-center justify-between p-3 bg-zinc-900/50 border border-zinc-800 rounded-xl">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-400 truncate">{tag.name}</p>
                <p className="text-[10px] text-zinc-500 uppercase">{tag.type} @ {tag.address}</p>
              </div>
              <div className="text-sm font-mono font-bold text-zinc-300">
                {tag.type === 'holding' ? slave.holdingRegisters[tag.address] : 
                 tag.type === 'input' ? slave.inputRegisters[tag.address] :
                 tag.type === 'coil' ? (slave.coils[tag.address] ? 'ON' : 'OFF') :
                 (slave.discreteInputs[tag.address] ? 'ON' : 'OFF')}
              </div>
            </div>
          ))}
          {slave.tags.length > 6 && (
            <div className="flex items-center justify-center p-3 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-xs">
              还有 {slave.tags.length - 6} 个点位...
            </div>
          )}
        </div>
      </Card>
    )}

    <TrendCharts slave={slave} config={config} />
  </motion.div>
);
