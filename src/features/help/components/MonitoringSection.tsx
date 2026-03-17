import React from 'react';
import { motion } from 'motion/react';
import { Monitor, Activity, MousePointer2, Terminal } from 'lucide-react';

export const MonitoringSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <Monitor size={24} /> 实时监控与视图管理
    </h3>

    <div className="grid grid-cols-1 gap-6">
      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit shrink-0">
          <Activity size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">全局通信看板 (Top Header)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            位于页面顶部的状态栏提供全天候的通信质量监控，帮助您实时评估仿真系统的运行负载。
          </p>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-muted-foreground uppercase block mb-1">连接数</span>
              <p className="text-xs text-muted-foreground/70">当前已建立 TCP 连接的 Modbus 主站数量。</p>
            </div>
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-muted-foreground uppercase block mb-1">吞吐量</span>
              <p className="text-xs text-muted-foreground/70">系统每秒处理的 Modbus 请求总数 (REQ/S)。</p>
            </div>
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-muted-foreground uppercase block mb-1">延迟</span>
              <p className="text-xs text-muted-foreground/70">请求从接收到响应的平均处理时间 (MS)。</p>
            </div>
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-muted-foreground uppercase block mb-1">异常</span>
              <p className="text-xs text-muted-foreground/70">出现 Modbus 异常响应码（如 0x01, 0x02）的占比。</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-orange-500/10 text-orange-400 rounded-xl h-fit shrink-0">
          <Terminal size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">报文级深度监控 (Hex Logger)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            除了宏观的通信看板，系统还提供了微观的报文级监控，帮助您精准分析每一帧 Modbus 数据。
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
            <li><strong>原始字节流</strong>：实时显示 RX/TX 原始 Hex 报文，支持语法高亮。</li>
            <li><strong>协议树拆解</strong>：自动将二进制数据解析为功能码、地址、数值等可读字段。</li>
            <li><strong>异常追踪</strong>：自动识别并标注 Modbus 异常响应，缩短故障排查时间。</li>
          </ul>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
          <MousePointer2 size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">视图状态记忆 (View Persistence)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            为了提升多从站操作的连贯性，系统为每个从站独立维护其视图状态。
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
            <li><strong>独立标签页</strong>：切换从站时，会自动恢复该从站上次查看的数据类型（如：线圈）。</li>
            <li><strong>地址范围</strong>：系统会记住每个从站您最关注的起始地址和显示长度。</li>
            <li><strong>解析配置</strong>：每个从站的端序（Endian）和数据类型解析设置均被独立保存。</li>
          </ul>
        </div>
      </div>
    </div>
  </motion.div>
);
