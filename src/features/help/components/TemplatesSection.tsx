import React from 'react';
import { motion } from 'motion/react';
import { LayoutTemplate } from 'lucide-react';

export const TemplatesSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <LayoutTemplate size={24} /> 资产模板与标签分组
    </h3>
    <div className="grid grid-cols-1 gap-6">
      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
          <LayoutTemplate size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">资产模板 (Asset Templates)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            在复杂的工业场景中，一个从站可能代表一台拥有数百个参数的复杂设备。资产模板允许您将一组寄存器配置（标签名、地址、类型、分组）定义为“标准模板”，并快速应用到多个从站。
          </p>
        </div>
      </div>
    </div>
  </motion.div>
);
