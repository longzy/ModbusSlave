import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Terminal, Cpu, Network, Code2, Zap, Database, LayoutDashboard, Play, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card } from '../../components/ui/Layout';

const ApiConsole = () => {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/slaves');
  const [body, setBody] = useState('{\n  "address": 0,\n  "value": 100\n}');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    setLoading(true);
    try {
      const options: RequestInit = {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
      };
      if (method === 'POST') {
        options.body = body;
      }
      
      const res = await fetch(path, options);
      const data = await res.json();
      setResponse({
        status: res.status,
        data
      });
    } catch (err: any) {
      setResponse({
        status: 'Error',
        data: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const endpoints = [
    { method: 'GET', path: '/api/slaves', label: '获取所有从站' },
    { method: 'GET', path: '/api/config', label: '获取全局配置' },
    { method: 'POST', path: '/api/slaves/1/registers', label: '写入从站 1 寄存器' },
    { method: 'POST', path: '/api/slaves/1/coils', label: '写入从站 1 线圈' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex gap-2">
            {endpoints.map((ep, i) => (
              <button
                key={i}
                onClick={() => {
                  setMethod(ep.method);
                  setPath(ep.path);
                }}
                className={`text-[10px] font-bold px-2 py-1 rounded border transition-all ${
                  path === ep.path ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                {ep.label}
              </button>
            ))}
          </div>
          
          <div className="flex gap-2">
            <select 
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-bold text-emerald-400 outline-none"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <input 
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm font-mono text-zinc-300 outline-none focus:ring-1 focus:ring-emerald-500/50"
            />
          </div>

          {method === 'POST' && (
            <textarea 
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs font-mono text-emerald-500/80 outline-none focus:ring-1 focus:ring-emerald-500/50"
            />
          )}

          <button
            onClick={handleTest}
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            {loading ? <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <Play size={16} fill="currentColor" />}
            发送请求
          </button>
        </div>

        <div className="bg-black border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">响应结果 (Response)</span>
            {response && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${response.status === 200 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                STATUS: {response.status}
              </span>
            )}
          </div>
          <div className="flex-1 p-4 overflow-auto max-h-[300px]">
            {response ? (
              <pre className="text-xs font-mono text-zinc-400 leading-relaxed">
                {JSON.stringify(response.data, null, 2)}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-700 gap-2 py-10">
                <Terminal size={32} opacity={0.2} />
                <p className="text-xs italic">等待请求发送...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const HelpView = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-12 pb-20"
    >
      <header>
        <h2 className="text-3xl font-bold tracking-tight">帮助文档</h2>
        <p className="text-zinc-500 mt-1">了解如何使用 MODBUS 从站仿真器进行测试与开发。</p>
      </header>

      {/* Quick Start */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-emerald-400">
          <Zap size={20} />
          <h3 className="text-xl font-bold">快速开始</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="1. 启动服务" subtitle="协议选择">
            <p className="text-sm text-zinc-400 mt-2">
              系统支持 <code className="text-emerald-500 bg-emerald-500/10 px-1 rounded">TCP</code> 和 <code className="text-emerald-500 bg-emerald-500/10 px-1 rounded">RTU</code> 协议。默认开启 TCP 监听端口 5020。
            </p>
          </Card>
          <Card title="2. 配置从站" subtitle="单元 ID">
            <p className="text-sm text-zinc-400 mt-2">
              默认从站 ID 为 <code className="text-emerald-500 bg-emerald-500/10 px-1 rounded">1</code>。您可以在侧边栏添加更多虚拟设备，每个设备拥有独立的数据区。
            </p>
          </Card>
          <Card title="3. 交互测试" subtitle="读写操作">
            <p className="text-sm text-zinc-400 mt-2">
              使用任何 Modbus 主站工具（如 Modscan、Poll 或自定义脚本）进行寄存器/线圈的读写。
            </p>
          </Card>
        </div>
      </section>

      {/* RTU Mode Info */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-emerald-400">
          <Network size={20} />
          <h3 className="text-xl font-bold">RTU 模式说明</h3>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <p className="text-sm text-zinc-400 leading-relaxed">
            在“系统设置”中切换至 RTU 模式后，仿真器将通过指定的串口（或虚拟串口）进行通讯。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="p-4 bg-black/30 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-500 uppercase mb-2">配置项</h4>
              <ul className="text-xs space-y-2 text-zinc-400">
                <li>• <span className="text-zinc-200">串口路径</span>: 如 /dev/ttyUSB0 或 COM1</li>
                <li>• <span className="text-zinc-200">波特率</span>: 9600, 19200, 115200 等</li>
                <li>• <span className="text-zinc-200">校验位</span>: None, Even, Odd</li>
              </ul>
            </div>
            <div className="p-4 bg-black/30 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-500 uppercase mb-2">注意事项</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                在 Headless 模式下，请确保运行环境已安装必要的串口驱动，且 API 配置中的路径与物理设备一致。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* UI Features */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <LayoutDashboard size={20} />
          <h3 className="text-xl font-bold">功能模块说明</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
              <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl h-fit">
                <Database size={24} />
              </div>
              <div>
                <h4 className="font-bold">数据存储 (Data Store)</h4>
                <p className="text-sm text-zinc-500 mt-1">
                  手动查看和修改保持寄存器 (Holding Registers) 和线圈 (Coils) 的值。点击数值即可直接编辑。
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
              <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl h-fit">
                <Zap size={24} />
              </div>
              <div>
                <h4 className="font-bold">动态仿真 (Simulation)</h4>
                <div className="text-sm text-zinc-500 mt-1">
                  为寄存器配置自动化规则：
                  <ul className="list-disc list-inside mt-2 space-y-1 opacity-80">
                    <li>正弦波：模拟周期性波动的传感器数据。</li>
                    <li>随机范围：模拟带有噪声的实时数据。</li>
                    <li>自动递增：模拟计数器或累加器。</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
              <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl h-fit">
                <Terminal size={24} />
              </div>
              <div>
                <h4 className="font-bold">系统日志 (Logs)</h4>
                <p className="text-sm text-zinc-500 mt-1">
                  实时监控所有 Modbus 报文交互。支持查看功能码、地址、长度以及原始数据包。
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl h-fit">
                <Cpu size={24} />
              </div>
              <div>
                <h4 className="font-bold">系统设置 (Settings)</h4>
                <p className="text-sm text-zinc-500 mt-1">
                  切换 TCP/RTU 模式，配置端口、波特率。支持“错误仿真”模式，用于测试主站的异常处理能力。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* API Console */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <Terminal size={20} />
          <h3 className="text-xl font-bold">内置 API 控制台</h3>
        </div>
        <Card title="交互式测试" subtitle="实时调用网关接口">
          <ApiConsole />
        </Card>
      </section>

      {/* Headless Mode */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <Terminal size={20} />
          <h3 className="text-xl font-bold">Headless (无界面) 模式</h3>
        </div>
        <div className="bg-black border border-zinc-800 rounded-3xl overflow-hidden">
          <div className="p-8 border-b border-zinc-800">
            <p className="text-zinc-400 leading-relaxed">
              仿真器提供完整的 REST API，允许自动化测试脚本在不打开浏览器的情况下控制仿真器状态。
              <span className="text-emerald-500 font-bold ml-2">该模式同时支持 TCP 和 RTU 协议。</span>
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
      </section>

      {/* Footer Note */}
      <footer className="pt-12 border-t border-zinc-900 flex items-center justify-between text-zinc-600">
        <div className="flex items-center gap-2">
          <BookOpen size={16} />
          <span className="text-xs">MODBUS Slave Emulator Documentation v1.0</span>
        </div>
        <span className="text-[10px] uppercase tracking-widest">Built for Engineers</span>
      </footer>
    </motion.div>
  );
};
