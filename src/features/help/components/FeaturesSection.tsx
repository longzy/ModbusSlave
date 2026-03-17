import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Database, Zap, History } from 'lucide-react';

export const FeaturesSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <LayoutDashboard size={24} /> 功能模块说明
    </h3>
    <div className="grid grid-cols-1 gap-6">
      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
          <Database size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">数据存储 (Data Store)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            提供直观的表格和网格视图，用于查看和修改四种标准 Modbus 数据类型：保持寄存器、输入寄存器、线圈和离散输入。
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
            <li><strong>虚拟滚动 (Virtual Scrolling)</strong>：针对海量数据点位（如 10,000+ 寄存器）进行了深度优化，确保界面操作始终流畅。</li>
            <li><strong>关注列表 (Watchlist)</strong>：支持跨从站、跨数据类型收藏核心点位，在“全局概览”中集中监控关键业务数据。</li>
            <li><strong>缩放与工程量 (Scaling)</strong>：支持配置线性缩放公式（y = kx + b），直接将寄存器原始值转换为工程单位（如：0-4000 对应 0-100%）。</li>
            <li><strong>多类型解析</strong>：支持 Int16, Uint16, Int32, Uint32, Float32 解析。</li>
            <li><strong>字节序切换</strong>：支持 ABCD, DCBA, BADC, CDAB 四种字节序配置。</li>
            <li><strong>位解析与编辑 (Bit Analysis)</strong>：支持在寄存器视图中展开位详情，为每个 Bit 定义独立标签、颜色及逻辑描述。</li>
            <li><strong>实时趋势图</strong>：点击地址右侧的图表图标，可开启 20 个采样点的实时趋势监控。</li>
            <li><strong>快照管理</strong>：支持保存当前所有寄存器状态为“快照”，并可一键恢复。</li>
            <li><strong>批量操作 (Batch Ops)</strong>：支持指定地址范围的批量填充（固定值、线性增长或随机），以及批量添加标签。</li>
            <li><strong>导入导出</strong>：支持 JSON 配置导出及 CSV 标签/数据导入。</li>
          </ul>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-purple-500/10 text-purple-400 rounded-xl h-fit shrink-0">
          <Zap size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">动态仿真 (Simulation)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            为寄存器配置自动化规则，无需手动修改即可模拟真实的设备数据变化。
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
            <li><strong>正弦波</strong>：模拟周期性波动的传感器数据（如温度、压力）。</li>
            <li><strong>随机范围</strong>：模拟带有噪声的实时数据。</li>
            <li><strong>自动递增</strong>：模拟计数器或累加器。</li>
            <li><strong>异常注入</strong>：模拟通讯异常（如非法功能码、非法地址等），可配置触发概率。</li>
            <li><strong>脚本逻辑</strong>：编写 JavaScript 代码实现复杂的联动逻辑。</li>
          </ul>
        </div>
      </div>

      <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
        <div className="p-4 bg-orange-500/10 text-orange-400 rounded-xl h-fit shrink-0">
          <History size={28} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">系统日志 (Logs)</h4>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            实时监控所有 Modbus 报文交互。支持查看功能码、地址、长度以及原始数据包（Hex 格式），是排查通讯问题的利器。
          </p>
        </div>
      </div>
    </div>
  </motion.div>
);
