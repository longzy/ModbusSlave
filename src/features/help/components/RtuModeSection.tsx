import React from 'react';
import { motion } from 'motion/react';
import { Network, Cpu } from 'lucide-react';

export const RtuModeSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <Network size={24} /> RTU 模式 (串口通讯)
    </h3>
    <div className="grid grid-cols-1 gap-6">
      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit shrink-0">
          <Cpu size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">串口配置</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            在“系统设置”中选择 RTU 协议后，您可以配置波特率、数据位、停止位和校验位。系统会自动列出当前可用的物理或虚拟串口。
          </p>
          <p className="text-xs text-muted-foreground/60 mt-4">
            如果您在本地测试，可以使用 <code>socat</code> 或 <code>com0com</code> 等工具创建虚拟串口对。
          </p>
        </div>
      </div>
    </div>
  </motion.div>
);
