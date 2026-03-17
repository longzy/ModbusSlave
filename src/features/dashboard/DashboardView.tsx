import React from 'react';
import { motion } from 'motion/react';
import { Activity, Play, Database, Star, Tag as TagIcon } from 'lucide-react';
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
        <h2 className="text-2xl font-bold tracking-tight text-foreground">{slave.name}</h2>
        <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/20">单元 ID: {slave.unitId}</span>
      </div>
      <p className="text-muted-foreground">实时监控该从站实例的运行状态。</p>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      <Card title="设备状态" subtitle="连通性检查">
        <div className="text-4xl font-light tracking-tighter text-emerald-600 dark:text-emerald-400">在线</div>
        <div className="mt-4 flex items-center gap-2 text-muted-foreground text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          准备就绪
        </div>
      </Card>
      <Card title="内存占用" subtitle="分配空间估算">
        <div className="text-4xl font-light tracking-tighter text-blue-500">
          {(((slave.holdingRegisters?.length || 0) + (slave.inputRegisters?.length || 0)) * 2 / 1024 + ((slave.coils?.length || 0) + (slave.discreteInputs?.length || 0)) / 8 / 1024).toFixed(1)} KB
        </div>
        <div className="mt-4 flex items-center gap-2 text-muted-foreground text-xs">
          <Database size={12} className="text-blue-500" />
          静态分配
        </div>
      </Card>
      <Card title="仿真规则" subtitle="当前激活逻辑数">
        <div className="text-4xl font-light tracking-tighter text-foreground">{slave.simulationRules.length}</div>
        <div className="mt-4 flex items-center gap-2 text-muted-foreground text-xs">
          <Play size={12} />
          {slave.simulationRunning ? '引擎运行中' : '引擎已暂停'}
        </div>
      </Card>
      <Card title="关注点位" subtitle="已加入关注列表">
        <div className="text-4xl font-light tracking-tighter text-amber-500">{(slave.watchlist || []).length}</div>
        <div className="mt-4 flex items-center gap-2 text-muted-foreground text-xs">
          <Star size={12} className="text-amber-500" fill="currentColor" />
          重点监控中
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
          <div key={stat.label} className="p-4 bg-muted/50 rounded-xl border border-border">
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">{stat.label}</p>
            <p className="text-xl font-bold text-foreground">{stat.val}</p>
          </div>
        ))}
      </div>
    </Card>

    <Card title="别名映射 (Tags)" subtitle="已定义的关键点位">
      {slave.tags?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {slave.tags.slice(0, 6).map(tag => (
            <div key={tag.id} className="flex items-center justify-between p-3 bg-muted/30 border border-border rounded-xl">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate">{tag.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase">{tag.type} @ {tag.address}</p>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono font-bold text-foreground/80">
                  {tag.type === 'holding' ? slave.holdingRegisters[tag.address] : 
                   tag.type === 'input' ? slave.inputRegisters[tag.address] :
                   tag.type === 'coil' ? (slave.coils[tag.address] ? 'ON' : 'OFF') :
                   (slave.discreteInputs[tag.address] ? 'ON' : 'OFF')}
                </div>
                {tag.scaling?.enabled && (
                  <div className="text-[10px] font-black text-emerald-500">
                    {(() => {
                      const raw = tag.type === 'holding' ? slave.holdingRegisters[tag.address] : slave.inputRegisters[tag.address];
                      const scaled = raw * tag.scaling.multiplier + tag.scaling.offset;
                      return `${tag.scaling.precision !== undefined ? scaled.toFixed(tag.scaling.precision) : scaled} ${tag.scaling.unit || ''}`;
                    })()}
                  </div>
                )}
              </div>
            </div>
          ))}
          {slave.tags.length > 6 && (
            <div className="flex items-center justify-center p-3 border border-dashed border-border rounded-xl text-muted-foreground text-xs">
              还有 {slave.tags.length - 6} 个点位...
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <TagIcon size={32} className="mb-2 opacity-20" />
          <p className="text-sm">暂无别名映射</p>
          <p className="text-xs opacity-60 mt-1">请在数据存储页面为寄存器添加别名</p>
        </div>
      )}
    </Card>

    {/* Watchlist Summary */}
    <Card title="关注列表 (Watchlist)" subtitle="实时数据监控">
      {(slave.watchlist || []).length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {slave.watchlist.map(item => {
            const tag = slave.tags?.find(t => t.address === item.address && t.type === item.type);
            const rawValue = item.type === 'holding' ? slave.holdingRegisters[item.address] : 
                          item.type === 'input' ? slave.inputRegisters[item.address] :
                          item.type === 'coil' ? (slave.coils[item.address] ? 1 : 0) :
                          (slave.discreteInputs[item.address] ? 1 : 0);
            
            let displayValue: any = rawValue;
            if (item.type === 'coil' || item.type === 'discrete') {
              displayValue = rawValue ? 'ON' : 'OFF';
            } else if (tag?.scaling?.enabled && typeof rawValue === 'number') {
              const scaled = rawValue * tag.scaling.multiplier + tag.scaling.offset;
              displayValue = tag.scaling.precision !== undefined ? scaled.toFixed(tag.scaling.precision) : scaled.toString();
              displayValue = `${displayValue} ${tag.scaling.unit || ''}`;
            }

            const activeBitLabels = tag?.bitLabels?.filter(bl => (rawValue & (1 << bl.bit)) !== 0) || [];
            
            return (
              <div key={`${item.type}-${item.address}`} className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">{item.type} @ {item.address}</span>
                  <Star size={10} className="text-amber-500" fill="currentColor" />
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-foreground truncate max-w-[100px]">{tag?.name || '未命名'}</span>
                  <span className="text-lg font-mono font-bold text-amber-600 dark:text-amber-400">{displayValue}</span>
                </div>
                {activeBitLabels.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1 pt-2 border-t border-amber-500/10">
                    {activeBitLabels.map(bl => (
                      <span key={bl.bit} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[8px] font-black uppercase tracking-tighter">
                        {bl.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Star size={32} className="mb-2 opacity-20" />
          <p className="text-sm">暂无关注点位</p>
          <p className="text-xs opacity-60 mt-1">请在数据存储页面点击星号收藏关键数据</p>
        </div>
      )}
    </Card>

    <TrendCharts slave={slave} config={config} />
  </motion.div>
);
