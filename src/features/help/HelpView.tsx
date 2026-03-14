import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Terminal, Cpu, Network, Code2, Zap, Database, LayoutDashboard, ChevronRight, History, Activity, Monitor, MousePointer2, LayoutTemplate, Tag as TagIcon } from 'lucide-react';
import { Card } from '../../components/ui/Layout';

export const HelpView = () => {
  const [activeSection, setActiveSection] = useState('quick-start');

  const sections = [
    { id: 'quick-start', label: '快速开始', icon: Zap },
    { id: 'features', label: '功能模块', icon: LayoutDashboard },
    { id: 'monitoring', label: '监控与视图', icon: Activity },
    { id: 'templates', label: '资产模板与分组', icon: LayoutTemplate },
    { id: 'scripting', label: '脚本化仿真 (高级)', icon: Code2 },
    { id: 'rtu-mode', label: 'RTU 模式', icon: Network },
    { id: 'headless', label: 'Headless 模式', icon: Terminal },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-[calc(100vh-6rem)]"
    >
      <header className="mb-8 shrink-0">
        <h2 className="text-3xl font-bold tracking-tight">使用帮助</h2>
        <p className="text-zinc-500 mt-1">了解如何使用 MODBUS 从站仿真器进行测试与开发。</p>
      </header>

      <div className="flex flex-1 gap-8 min-h-0">
        {/* Navigation Sidebar */}
        <div className="w-64 shrink-0 overflow-y-auto custom-scrollbar pr-2">
          <nav className="space-y-2">
            {sections.map(section => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-emerald-500/10 text-emerald-400 font-bold' 
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} />
                    <span className="text-sm">{section.label}</span>
                  </div>
                  {isActive && <ChevronRight size={16} />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 pb-20">
          {activeSection === 'quick-start' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="prose prose-invert max-w-none">
                <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                  <Zap size={24} /> 快速开始
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  <Card title="1. 启动服务" subtitle="协议选择">
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      系统支持 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">TCP</code> 和 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">RTU</code> 协议。默认开启 TCP 监听端口 5020。您可以在“系统设置”中随时切换协议和端口。
                    </p>
                  </Card>
                  <Card title="2. 配置从站" subtitle="单元 ID">
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      默认从站 ID 为 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">1</code>。您可以在左侧边栏底部点击“+”添加更多虚拟设备，每个设备拥有独立的数据区和仿真规则。
                    </p>
                  </Card>
                  <Card title="3. 交互测试" subtitle="读写操作">
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      使用任何标准的 Modbus 主站工具（如 Modscan、Modbus Poll 或您自定义的脚本）连接到本机的 5020 端口，即可进行寄存器和线圈的读写测试。
                    </p>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'features' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <LayoutDashboard size={24} /> 功能模块说明
              </h3>
              <div className="grid grid-cols-1 gap-6">
                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
                    <Database size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">数据存储 (Data Store)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      提供直观的表格和网格视图，用于查看和修改四种标准 Modbus 数据类型：保持寄存器、输入寄存器、线圈和离散输入。
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-zinc-500 list-disc list-inside">
                      <li><strong>多类型解析</strong>：支持 Int16, Uint16, Int32, Uint32, Float32 解析。</li>
                      <li><strong>字节序切换</strong>：支持 ABCD, DCBA, BADC, CDAB 四种字节序配置。</li>
                      <li><strong>实时趋势图</strong>：点击地址右侧的图表图标，可开启 20 个采样点的实时趋势监控。</li>
                      <li><strong>快照管理</strong>：支持保存当前所有寄存器状态为“快照”，并可一键恢复。</li>
                      <li><strong>批量操作</strong>：支持指定地址范围的批量填充（固定值、线性增长或随机）。</li>
                      <li><strong>导入导出</strong>：支持 JSON 配置导出及 CSV 标签/数据导入。</li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-purple-500/10 text-purple-400 rounded-xl h-fit shrink-0">
                    <Zap size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">动态仿真 (Simulation)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      为寄存器配置自动化规则，无需手动修改即可模拟真实的设备数据变化。
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-zinc-500 list-disc list-inside">
                      <li><strong>正弦波</strong>：模拟周期性波动的传感器数据（如温度、压力）。</li>
                      <li><strong>随机范围</strong>：模拟带有噪声的实时数据。</li>
                      <li><strong>自动递增</strong>：模拟计数器或累加器。</li>
                      <li><strong>异常注入</strong>：模拟通讯异常（如非法功能码、非法地址等），可配置触发概率。</li>
                      <li><strong>脚本逻辑</strong>：编写 JavaScript 代码实现复杂的联动逻辑。</li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-orange-500/10 text-orange-400 rounded-xl h-fit shrink-0">
                    <History size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">系统日志 (Logs)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      实时监控所有 Modbus 报文交互。支持查看功能码、地址、长度以及原始数据包（Hex 格式），是排查通讯问题的利器。
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'monitoring' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <Monitor size={24} /> 实时监控与视图管理
              </h3>

              <div className="grid grid-cols-1 gap-6">
                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit shrink-0">
                    <Activity size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">全局通信看板 (Top Header)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      位于页面顶部的状态栏提供全天候的通信质量监控，帮助您实时评估仿真系统的运行负载。
                    </p>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="bg-black/40 p-3 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-black text-zinc-500 uppercase block mb-1">连接数</span>
                        <p className="text-xs text-zinc-400">当前已建立 TCP 连接的 Modbus 主站数量。</p>
                      </div>
                      <div className="bg-black/40 p-3 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-black text-zinc-500 uppercase block mb-1">吞吐量</span>
                        <p className="text-xs text-zinc-400">系统每秒处理的 Modbus 请求总数 (REQ/S)。</p>
                      </div>
                      <div className="bg-black/40 p-3 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-black text-zinc-500 uppercase block mb-1">延迟</span>
                        <p className="text-xs text-zinc-400">请求从接收到响应的平均处理时间 (MS)。</p>
                      </div>
                      <div className="bg-black/40 p-3 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-black text-zinc-500 uppercase block mb-1">异常</span>
                        <p className="text-xs text-zinc-400">出现 Modbus 异常响应码（如 0x01, 0x02）的占比。</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
                    <MousePointer2 size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">视图状态记忆 (View Persistence)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      为了提升多从站操作的连贯性，系统为每个从站独立维护其视图状态。
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-zinc-500 list-disc list-inside">
                      <li><strong>独立标签页</strong>：切换从站时，会自动恢复该从站上次查看的数据类型（如：线圈）。</li>
                      <li><strong>地址范围</strong>：系统会记住每个从站您最关注的起始地址和显示长度。</li>
                      <li><strong>解析配置</strong>：每个从站的端序（Endian）和数据类型解析设置均被独立保存。</li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'templates' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <LayoutTemplate size={24} /> 资产模板与标签分组
              </h3>
              <div className="grid grid-cols-1 gap-6">
                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-blue-500/10 text-blue-400 rounded-xl h-fit shrink-0">
                    <LayoutTemplate size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">资产模板 (Asset Templates)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      在复杂的工业场景中，一个从站可能代表一台拥有数百个参数的复杂设备。资产模板允许您将一组寄存器配置（标签名、地址、类型、分组）定义为“标准模板”，实现一键批量部署。
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-zinc-500 list-disc list-inside">
                      <li><strong>快速创建</strong>：支持从现有从站一键提取配置生成模板。</li>
                      <li><strong>批量部署</strong>：将标准模板（如：标准电机、温控器）应用到多个从站，确保配置一致性。</li>
                      <li><strong>标准化管理</strong>：统一管理设备参数模型，减少重复配置工作。</li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                  <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit shrink-0">
                    <TagIcon size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-zinc-200">标签分组 (Tag Grouping)</h4>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      支持将寄存器按功能（如“动力系统”、“温控系统”）进行逻辑分组，解决扁平化列表查找困难的问题。
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-zinc-500 list-disc list-inside">
                      <li><strong>逻辑分类</strong>：为每个标签设置 Group 属性，实现参数的结构化管理。</li>
                      <li><strong>分组过滤</strong>：在数据存储视图中，可以通过分组下拉框快速筛选特定功能的参数。</li>
                      <li><strong>可视化增强</strong>：分组信息在表格中以醒目的标签形式展示，提高辨识度。</li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'scripting' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <Code2 size={24} /> 脚本化仿真详细说明
              </h3>
              
              <div className="prose prose-invert max-w-none space-y-6">
                <p className="text-zinc-400 leading-relaxed">
                  脚本化仿真允许您使用 JavaScript 编写自定义逻辑，实现复杂的寄存器联动、条件触发和高级数学运算。仿真引擎会以 <strong>1Hz (每秒1次)</strong> 的频率自动执行您编写的脚本。
                </p>

                <Card title="可用变量 (API)" subtitle="在脚本中直接访问的数据区">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <code className="text-emerald-400 font-bold text-lg">H</code>
                      <p className="text-xs text-zinc-500 mt-1">保持寄存器数组 (Holding Registers)</p>
                      <p className="text-xs text-zinc-400 mt-2 font-mono">H[0] = 100; // 写入<br/>let val = H[1]; // 读取</p>
                    </div>
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <code className="text-emerald-400 font-bold text-lg">I</code>
                      <p className="text-xs text-zinc-500 mt-1">输入寄存器数组 (Input Registers)</p>
                      <p className="text-xs text-zinc-400 mt-2 font-mono">I[0] = 50; // 写入</p>
                    </div>
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <code className="text-emerald-400 font-bold text-lg">C</code>
                      <p className="text-xs text-zinc-500 mt-1">线圈数组 (Coils) - 值为 0 或 1</p>
                      <p className="text-xs text-zinc-400 mt-2 font-mono">C[0] = 1; // 闭合线圈</p>
                    </div>
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <code className="text-emerald-400 font-bold text-lg">D</code>
                      <p className="text-xs text-zinc-500 mt-1">离散输入数组 (Discrete Inputs) - 值为 0 或 1</p>
                      <p className="text-xs text-zinc-400 mt-2 font-mono">D[0] = 0; // 断开输入</p>
                    </div>
                  </div>
                </Card>

                <div className="space-y-4 mt-8">
                  <h4 className="text-lg font-bold text-zinc-200">联动仿真 (Multi-Slave Linkage)</h4>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    通过 <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded">slaveManager</code> 对象，您可以在一个从站的脚本中读取或修改其他从站的数据，实现跨设备的联动仿真。
                  </p>
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-2 bg-zinc-800/50 border-b border-zinc-800 text-sm font-bold text-zinc-300">
                      联动示例: 跨从站数据同步
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-zinc-500 mb-3">当从站 1 的寄存器 0 值改变时，自动同步到从站 2 的寄存器 0。</p>
                      <pre className="text-sm font-mono text-emerald-400 bg-black p-4 rounded-xl overflow-x-auto">
{`const s2 = slaveManager.getSlave(2);
if (s2) {
  s2.holdingRegisters[0] = H[0];
}`}
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mt-8">
                  <h4 className="text-lg font-bold text-zinc-200">常见应用场景与示例</h4>
                  
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-2 bg-zinc-800/50 border-b border-zinc-800 text-sm font-bold text-zinc-300">
                      1. 条件触发 (报警逻辑)
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-zinc-500 mb-3">当保持寄存器 0 的温度值超过 100 时，自动闭合线圈 1（触发报警）。</p>
                      <pre className="text-sm font-mono text-emerald-400 bg-black p-4 rounded-xl overflow-x-auto">
{`if (H[0] > 100) {
  C[1] = 1;
} else {
  C[1] = 0;
}`}
                      </pre>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-2 bg-zinc-800/50 border-b border-zinc-800 text-sm font-bold text-zinc-300">
                      2. 寄存器联动 (数学计算)
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-zinc-500 mb-3">将寄存器 0 和 1 的值相加，乘以系数后存入寄存器 2。</p>
                      <pre className="text-sm font-mono text-emerald-400 bg-black p-4 rounded-xl overflow-x-auto">
{`// 注意：Modbus 寄存器只能存储整数，需使用 Math.floor 或 Math.round
H[2] = Math.floor((H[0] + H[1]) * 1.5);`}
                      </pre>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-2 bg-zinc-800/50 border-b border-zinc-800 text-sm font-bold text-zinc-300">
                      3. 自定义复杂波形
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-zinc-500 mb-3">利用 JavaScript 的 Math 库生成自定义的衰减震荡波。</p>
                      <pre className="text-sm font-mono text-emerald-400 bg-black p-4 rounded-xl overflow-x-auto">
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
                </div>
                
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mt-6">
                  <h4 className="text-sm font-bold text-orange-400 flex items-center gap-2 mb-2">
                    <Terminal size={16} /> 注意事项
                  </h4>
                  <ul className="text-xs text-orange-400/80 space-y-1 list-disc list-inside">
                    <li>脚本在沙箱环境中执行，无法访问 `window` 或 `document` 等浏览器 API。</li>
                    <li>请确保写入寄存器的值为 <strong>0 - 65535 之间的整数</strong>，否则可能导致数据溢出或异常。</li>
                    <li>如果脚本存在语法错误，仿真引擎会捕获异常并在系统日志中输出错误信息，不会导致整个系统崩溃。</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'rtu-mode' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <Network size={24} /> RTU 模式说明
              </h3>
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                  在“系统设置”中切换至 RTU 模式后，仿真器将通过指定的串口（或虚拟串口）进行通讯。这对于测试需要物理串口连接的工业网关或 PLC 非常有用。
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 bg-black/40 rounded-xl border border-zinc-800">
                    <h4 className="text-sm font-bold text-zinc-300 mb-4">配置参数</h4>
                    <ul className="text-sm space-y-3 text-zinc-400">
                      <li className="flex justify-between border-b border-zinc-800/50 pb-2">
                        <span className="text-zinc-500">串口路径</span>
                        <code className="text-emerald-400">/dev/ttyUSB0</code>
                      </li>
                      <li className="flex justify-between border-b border-zinc-800/50 pb-2">
                        <span className="text-zinc-500">波特率</span>
                        <code className="text-emerald-400">9600, 115200</code>
                      </li>
                      <li className="flex justify-between border-b border-zinc-800/50 pb-2">
                        <span className="text-zinc-500">数据位</span>
                        <code className="text-emerald-400">8</code>
                      </li>
                      <li className="flex justify-between border-b border-zinc-800/50 pb-2">
                        <span className="text-zinc-500">校验位</span>
                        <code className="text-emerald-400">None, Even, Odd</code>
                      </li>
                    </ul>
                  </div>
                  <div className="p-5 bg-black/40 rounded-xl border border-zinc-800">
                    <h4 className="text-sm font-bold text-zinc-300 mb-4">环境要求</h4>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      在 Linux/macOS 环境下，请确保运行环境拥有访问串口设备的权限（通常需要将用户加入 <code>dialout</code> 组）。
                      <br/><br/>
                      如果您在本地测试，可以使用 <code>socat</code> 或 <code>com0com</code> 等工具创建虚拟串口对。
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'headless' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
                <Terminal size={24} /> Headless (无界面) 模式
              </h3>
              <div className="bg-black border border-zinc-800 rounded-3xl overflow-hidden">
                <div className="p-8 border-b border-zinc-800">
                  <p className="text-zinc-400 leading-relaxed">
                    仿真器提供完整的 REST API，允许自动化测试脚本在不打开浏览器的情况下控制仿真器状态。
                    <span className="text-emerald-500 font-bold ml-2">该模式同时支持 TCP 和 RTU 协议。</span>
                  </p>
                  <p className="text-sm text-zinc-500 mt-4">
                    提示：您可以使用左侧导航栏的 <strong>API 控制台</strong> 直接在浏览器中测试这些接口。
                  </p>
                </div>
                <div className="p-8 space-y-8">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Code2 size={14} /> 核心 API 接口
                    </h4>
                    <div className="space-y-3">
                      {[
                        { method: 'GET', path: '/api/slaves', desc: '获取所有从站当前数据状态' },
                        { method: 'POST', path: '/api/slaves/:id/registers', desc: '写入指定从站的寄存器', payload: '{ "address": 0, "value": 100 }' },
                        { method: 'POST', path: '/api/slaves/:id/coils', desc: '写入指定从站的线圈', payload: '{ "address": 0, "value": true }' },
                        { method: 'POST', path: '/api/config', desc: '更新全局通讯配置' },
                      ].map((api, i) => (
                        <div key={i} className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-zinc-900 rounded-xl border border-zinc-800/50">
                          <span className={`text-[10px] font-black px-2 py-1 rounded w-fit ${api.method === 'GET' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {api.method}
                          </span>
                          <code className="text-sm font-mono text-zinc-300">{api.path}</code>
                          <span className="text-xs text-zinc-500 md:ml-auto">{api.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Terminal size={14} /> 自动化测试示例 (Python)
                    </h4>
                    <pre className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 font-mono text-xs leading-relaxed overflow-x-auto text-emerald-500/80">
{`import requests

# 1. 预设仿真器状态
requests.post("http://localhost:3000/api/slaves/1/registers", json={
    "address": 10,
    "value": 500
})

# 2. 此时使用 Modbus 客户端读取地址 10，将获得 500
# 3. 也可以通过 API 验证测试结果
status = requests.get("http://localhost:3000/api/slaves/1").json()
print(f"当前寄存器值: {status['holdingRegisters'][10]}")`}
                    </pre>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
