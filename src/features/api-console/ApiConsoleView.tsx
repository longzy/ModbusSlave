import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Terminal, Play, Code2, Copy, Check } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import ReactJson from 'react-json-view';
import { useTheme } from '../../hooks/useTheme';

export const ApiConsoleView = () => {
  const { theme } = useTheme();
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/slaves');
  const [body, setBody] = useState('{\n  "address": 0,\n  "value": 100\n}');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const copyToClipboard = () => {
    if (response?.data) {
      navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const endpoints = [
    { method: 'GET', path: '/api/slaves', label: '获取所有从站', defaultBody: '' },
    { method: 'GET', path: '/api/slaves/1', label: '获取从站 1 详情', defaultBody: '' },
    { method: 'GET', path: '/api/config', label: '获取全局配置', defaultBody: '' },
    { method: 'POST', path: '/api/config', label: '更新全局配置', defaultBody: '{\n  "tcpPort": 5020,\n  "protocol": "TCP"\n}' },
    { method: 'POST', path: '/api/slaves/1/registers', label: '写入保持寄存器', defaultBody: '{\n  "address": 0,\n  "value": 100\n}' },
    { method: 'POST', path: '/api/slaves/1/input-registers', label: '写入输入寄存器', defaultBody: '{\n  "address": 0,\n  "value": 100\n}' },
    { method: 'POST', path: '/api/slaves/1/coils', label: '写入线圈', defaultBody: '{\n  "address": 0,\n  "value": true\n}' },
    { method: 'POST', path: '/api/slaves/1/discrete-inputs', label: '写入离散输入', defaultBody: '{\n  "address": 0,\n  "value": true\n}' },
    { method: 'POST', path: '/api/slaves/1/simulation/start', label: '启动仿真', defaultBody: '' },
    { method: 'POST', path: '/api/slaves/1/simulation/stop', label: '停止仿真', defaultBody: '' },
    { method: 'POST', path: '/api/slaves/1/rules', label: '更新仿真规则', defaultBody: '[\n  {\n    "id": "rule-1",\n    "type": "increment",\n    "address": 0,\n    "step": 1\n  }\n]' },
    { method: 'GET', path: '/api/slaves/1/logs', label: '获取仿真日志', defaultBody: '' },
    { method: 'POST', path: '/api/slaves/1/snapshots', label: '创建快照', defaultBody: '{\n  "name": "Snapshot 1"\n}' },
    { method: 'POST', path: '/api/slaves/1/snapshots/snap-1/apply', label: '应用快照', defaultBody: '' },
    { method: 'DELETE', path: '/api/slaves/1/snapshots/snap-1', label: '删除快照', defaultBody: '' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <header>
        <h2 className="text-2xl font-bold tracking-tight">API 控制台</h2>
        <p className="text-muted-foreground mt-1">内置 REST API 测试工具，用于验证自动化脚本和集成。</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card title="请求配置" subtitle="设置 HTTP 方法和路径">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {endpoints.map((ep, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setMethod(ep.method);
                      setPath(ep.path);
                      if (ep.defaultBody !== undefined) {
                        setBody(ep.defaultBody);
                      }
                    }}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
                      method === ep.method && path === ep.path 
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                        : 'bg-muted border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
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
                  className="bg-muted border border-border rounded-xl px-4 py-3 text-sm font-bold text-emerald-400 outline-none focus:ring-2 focus:ring-emerald-500/50"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                </select>
                <input 
                  type="text"
                  value={path}
                  onChange={(e) => setPath(e.target.value)}
                  className="flex-1 bg-muted border border-border rounded-xl px-4 py-3 text-sm font-mono text-foreground outline-none focus:ring-2 focus:ring-emerald-500/50"
                  placeholder="/api/..."
                />
              </div>

              {method === 'POST' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Request Body (JSON)</label>
                  <textarea 
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={6}
                    className="w-full bg-background border border-border rounded-xl p-4 text-sm font-mono text-emerald-500/80 outline-none focus:ring-2 focus:ring-emerald-500/50 custom-scrollbar"
                  />
                </div>
              )}

              <button
                onClick={handleTest}
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
              >
                {loading ? <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <Play size={18} fill="currentColor" />}
                发送请求
              </button>
            </div>
          </Card>
          
          <div className="space-y-6">
            <Card title="Headless 模式" subtitle="自动化测试集成">
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  仿真器提供完整的 REST API，允许自动化测试脚本在不打开浏览器的情况下控制仿真器状态。
                </p>
                <div className="bg-muted p-3 rounded-xl border border-border">
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Code2 size={12} /> 核心 API 接口
                  </h4>
                  <ul className="space-y-1 text-[10px] text-muted-foreground font-mono">
                    <li><span className="text-blue-400">GET</span> /api/slaves</li>
                    <li><span className="text-emerald-400">POST</span> /api/slaves/:id/registers</li>
                    <li><span className="text-emerald-400">POST</span> /api/slaves/:id/coils</li>
                    <li><span className="text-emerald-400">POST</span> /api/config</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card title="OpenAPI 文档" subtitle="集成与开发指南">
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  系统自动生成 OpenAPI (Swagger) 规范，支持一键生成多种语言的客户端代码。
                </p>
                <div className="bg-muted p-3 rounded-xl border border-border">
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Code2 size={12} /> 使用说明
                  </h4>
                  <ul className="space-y-1 text-[10px] text-muted-foreground font-mono">
                    <li>1. 访问 <a href="/api/docs" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">/api/docs</a></li>
                    <li>2. 查看完整接口定义</li>
                    <li>3. 使用 Swagger UI 测试</li>
                    <li>4. 导出 JSON/YAML 规范</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[600px]">
          <div className="px-6 py-4 bg-muted/50 border-b border-border flex justify-between items-center">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Terminal size={16} />
              响应结果 (Response)
            </span>
            <div className="flex items-center gap-3">
              {response && (
                <button 
                  onClick={copyToClipboard}
                  className="text-muted-foreground hover:text-emerald-400 transition-colors"
                  title="复制 JSON"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              )}
              {response && (
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${response.status === 200 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  STATUS: {response.status}
                </span>
              )}
            </div>
          </div>
          <div className="flex-1 p-6 overflow-auto custom-scrollbar">
            {response ? (
              <ReactJson 
                src={response.data} 
                theme={theme === 'dark' ? 'monokai' : 'rgh'} 
                collapsed={false}
                enableClipboard={false}
                displayDataTypes={false}
                displayObjectSize={false}
                style={{ backgroundColor: 'transparent', fontSize: '12px' }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 gap-4">
                <Terminal size={48} opacity={0.2} />
                <p className="text-sm italic">等待请求发送...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
