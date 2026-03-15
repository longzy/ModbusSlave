import React from 'react';
import { motion } from 'motion/react';
import { Code2, Terminal } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';

export const ScriptingSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <Code2 size={24} /> 脚本化仿真 (高级)
    </h3>
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">
        脚本化仿真允许您使用 JavaScript 编写自定义逻辑，实现复杂的寄存器联动、条件触发和高级数学运算。仿真引擎会以 <strong>1Hz (每秒1次)</strong> 的频率自动执行您编写的脚本。
      </p>

      <Card title="可用变量 (API)" subtitle="在脚本中直接访问的数据区">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="bg-muted/50 p-4 rounded-xl border border-border">
            <code className="text-emerald-400 font-bold text-lg">H</code>
            <p className="text-xs text-muted-foreground/60 mt-1">保持寄存器数组 (Holding Registers)</p>
            <p className="text-xs text-muted-foreground mt-2 font-mono">H[0] = 100; // 写入<br/>let val = H[1]; // 读取</p>
          </div>
          <div className="bg-muted/50 p-4 rounded-xl border border-border">
            <code className="text-emerald-400 font-bold text-lg">I</code>
            <p className="text-xs text-muted-foreground/60 mt-1">输入寄存器数组 (Input Registers)</p>
            <p className="text-xs text-muted-foreground mt-2 font-mono">I[0] = 50; // 写入</p>
          </div>
          <div className="bg-muted/50 p-4 rounded-xl border border-border">
            <code className="text-emerald-400 font-bold text-lg">C</code>
            <p className="text-xs text-muted-foreground/60 mt-1">线圈数组 (Coils) - 值为 0 或 1</p>
            <p className="text-xs text-muted-foreground mt-2 font-mono">C[0] = 1; // 闭合线圈</p>
          </div>
          <div className="bg-muted/50 p-4 rounded-xl border border-border">
            <code className="text-emerald-400 font-bold text-lg">D</code>
            <p className="text-xs text-muted-foreground/60 mt-1">离散输入数组 (Discrete Inputs) - 值为 0 或 1</p>
            <p className="text-xs text-muted-foreground mt-2 font-mono">D[0] = 0; // 断开输入</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4 mt-8">
        <h4 className="text-lg font-bold text-foreground">联动仿真 (Multi-Slave Linkage)</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          通过 <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">slaveManager</code> 对象，您可以在一个从站的脚本中读取或修改其他从站的数据，实现跨设备的联动仿真。
        </p>
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-4 py-2 bg-muted/50 border-b border-border text-sm font-bold text-muted-foreground">
            联动示例: 跨从站数据同步
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground/60 mb-3">当从站 1 的寄存器 0 值改变时，自动同步到从站 2 的寄存器 0。</p>
            <pre className="text-sm font-mono text-emerald-400 bg-muted p-4 rounded-xl overflow-x-auto">
{`const s2 = slaveManager.getSlave(2);
if (s2) {
  s2.holdingRegisters[0] = H[0];
}`}
            </pre>
          </div>
        </div>
      </div>

      <div className="space-y-4 mt-8">
        <h4 className="text-lg font-bold text-foreground">常见应用场景与示例</h4>
        
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-4 py-2 bg-muted/50 border-b border-border text-sm font-bold text-muted-foreground">
            1. 条件触发 (报警逻辑)
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground/60 mb-3">当保持寄存器 0 的温度值超过 100 时，自动闭合线圈 1（触发报警）。</p>
            <pre className="text-sm font-mono text-emerald-400 bg-muted p-4 rounded-xl overflow-x-auto">
{`if (H[0] > 100) {
  C[1] = 1;
} else {
  C[1] = 0;
}`}
            </pre>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-4 py-2 bg-muted/50 border-b border-border text-sm font-bold text-muted-foreground">
            2. 寄存器联动 (数学计算)
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground/60 mb-3">将寄存器 0 和 1 的值相加，乘以系数后存入寄存器 2。</p>
            <pre className="text-sm font-mono text-emerald-400 bg-muted p-4 rounded-xl overflow-x-auto">
{`// 注意：Modbus 寄存器只能存储整数，需使用 Math.floor 或 Math.round
H[2] = Math.floor((H[0] + H[1]) * 1.5);`}
            </pre>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-4 py-2 bg-muted/50 border-b border-border text-sm font-bold text-muted-foreground">
            3. 自定义复杂波形
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground/60 mb-3">利用 JavaScript 的 Math 库生成自定义的衰减震荡波。</p>
            <pre className="text-sm font-mono text-emerald-400 bg-muted p-4 rounded-xl overflow-x-auto">
{`const time = Date.now() / 1000;
// 衰减系数
const decay = Math.exp(-(time % 10) * 0.5);
// 震荡
const osc = Math.sin(time * 5);
// 映射到 0-1000 范围
H[10] = Math.floor(500 + 500 * decay * osc);`}
            </pre>
          </div>
        </div>
        
        <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mt-6">
          <h4 className="text-sm font-bold text-orange-400 flex items-center gap-2 mb-2">
            <Terminal size={16} /> 注意事项
          </h4>
          <ul className="text-xs text-orange-400/80 space-y-1 list-disc list-inside">
            <li>脚本在沙箱环境中执行，无法访问 \`window\` 或 \`document\` 等浏览器 API。</li>
            <li>请确保写入寄存器的值为 <strong>0 - 65535 之间的整数</strong>，否则可能导致数据溢出或异常。</li>
          </ul>
        </div>
      </div>
    </div>
  </motion.div>
);
