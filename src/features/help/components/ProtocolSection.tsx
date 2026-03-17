import React from 'react';
import { motion } from 'motion/react';
import { Terminal, Search, Copy, ListTree } from 'lucide-react';

export const ProtocolSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <Terminal size={24} /> 报文抓包与协议分析 (Hex Logger)
    </h3>

    <div className="grid grid-cols-1 gap-6">
      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit shrink-0">
          <Search size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">实时报文拦截 (Real-time Capture)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            系统深度拦截 TCP 与 RTU 链路的原始字节流，提供毫秒级的报文监控。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-emerald-500 uppercase block mb-1">RX (接收)</span>
              <p className="text-xs text-muted-foreground/70">主站发送给仿真器的请求报文，用于验证主站指令是否正确。</p>
            </div>
            <div className="bg-background/40 p-3 rounded-lg border border-border">
              <span className="text-[10px] font-black text-blue-500 uppercase block mb-1">TX (发送)</span>
              <p className="text-xs text-muted-foreground/70">仿真器回传给主站的响应报文，用于验证数据组包逻辑。</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-amber-500/10 text-amber-400 rounded-xl h-fit shrink-0">
          <ListTree size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">协议树解析 (Protocol Tree)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            无需手动查阅 Modbus 规范，系统自动将 Hex 报文拆解为可读字段。
          </p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground/70">
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong>高亮标识</strong>：Hex 视图中通过颜色区分 MBAP、从站 ID、功能码、地址和数据负载。</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <span><strong>字段还原</strong>：自动提取寄存器数量、字节数、具体数值等关键协议参数。</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
              <span><strong>异常诊断</strong>：当发生异常响应（Exception）时，系统会明确标注错误码含义。</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
          <Copy size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">便捷调试工具</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            为开发者设计的快捷操作，加速调试流程。
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
            <li><strong>一键复制</strong>：支持复制原始 Hex 字符串，方便粘贴到其他分析工具或文档。</li>
            <li><strong>暂停监控</strong>：在报文洪流中点击“暂停”按钮，锁定当前屏幕以便仔细分析。</li>
            <li><strong>报文过滤</strong>：支持按源（Source）或级别（Level）过滤无关日志。</li>
          </ul>
        </div>
      </div>
    </div>
  </motion.div>
);
