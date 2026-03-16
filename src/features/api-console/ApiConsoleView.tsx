import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Terminal, Play, Code2, Copy, Check, ChevronDown } from 'lucide-react';
import { Card } from '../../components/ui/Layout';
import { Button, Input, Select } from '../../components/ui';
import ReactJson from 'react-json-view';
import { useTheme } from '../../hooks/useTheme';
import Editor from '@monaco-editor/react';

export const ApiConsoleView = () => {
  const { theme } = useTheme();
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/slaves');
  const [body, setBody] = useState('{\n  "address": 0,\n  "value": 100\n}');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string>('从站数据');

  const handleTest = async () => {
    setLoading(true);
    try {
      const options: RequestInit = {
        method,
        headers: method !== 'GET' && method !== 'DELETE' ? { 'Content-Type': 'application/json' } : {},
      };
      if (method !== 'GET' && method !== 'DELETE') {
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

  const endpointGroups = [
    {
      title: '全局配置',
      items: [
        { method: 'GET', path: '/api/slaves', label: '获取所有从站', defaultBody: '' },
        { method: 'GET', path: '/api/config', label: '获取全局配置', defaultBody: '' },
        { method: 'POST', path: '/api/config', label: '更新全局配置', defaultBody: '{\n  "tcpPort": 5020,\n  "protocol": "TCP"\n}' },
      ]
    },
    {
      title: '从站数据',
      items: [
        { method: 'GET', path: '/api/slaves/1', label: '获取从站详情', defaultBody: '' },
        { method: 'POST', path: '/api/slaves/1/registers', label: '写入保持寄存器', defaultBody: '{\n  "address": 0,\n  "value": 100\n}' },
        { method: 'POST', path: '/api/slaves/1/input-registers', label: '写入输入寄存器', defaultBody: '{\n  "address": 0,\n  "value": 100\n}' },
        { method: 'POST', path: '/api/slaves/1/coils', label: '写入线圈', defaultBody: '{\n  "address": 0,\n  "value": true\n}' },
        { method: 'POST', path: '/api/slaves/1/discrete-inputs', label: '写入离散输入', defaultBody: '{\n  "address": 0,\n  "value": true\n}' },
      ]
    },
    {
      title: '仿真控制',
      items: [
        { method: 'POST', path: '/api/slaves/1/simulation/start', label: '启动仿真', defaultBody: '' },
        { method: 'POST', path: '/api/slaves/1/simulation/stop', label: '停止仿真', defaultBody: '' },
        { method: 'POST', path: '/api/slaves/1/rules', label: '更新仿真规则', defaultBody: '[\n  {\n    "id": "rule-1",\n    "type": "increment",\n    "address": 0,\n    "step": 1\n  }\n]' },
        { method: 'GET', path: '/api/slaves/1/logs', label: '获取仿真日志', defaultBody: '' },
      ]
    },
    {
      title: '快照管理',
      items: [
        { method: 'POST', path: '/api/slaves/1/snapshots', label: '创建快照', defaultBody: '{\n  "name": "Snapshot 1"\n}' },
        { method: 'POST', path: '/api/slaves/1/snapshots/snap-1/apply', label: '应用快照', defaultBody: '' },
        { method: 'DELETE', path: '/api/slaves/1/snapshots/snap-1', label: '删除快照', defaultBody: '' },
      ]
    }
  ];

  const methodColors: Record<string, string> = {
    GET: 'text-blue-500',
    POST: 'text-emerald-500',
    PUT: 'text-amber-500',
    DELETE: 'text-red-500'
  };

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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 space-y-6">
          <Card title="请求配置" subtitle="设置 HTTP 方法和路径">
            <div className="space-y-6">
              {/* Endpoint Groups */}
              <div className="space-y-3">
                <div className="flex gap-2 border-b border-border pb-2 overflow-x-auto custom-scrollbar">
                  {endpointGroups.map(group => (
                    <button
                      key={group.title}
                      onClick={() => setActiveGroup(group.title)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                        activeGroup === group.title 
                          ? 'text-emerald-500 border-b-2 border-emerald-500 bg-emerald-500/5' 
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {group.title}
                    </button>
                  ))}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {endpointGroups.find(g => g.title === activeGroup)?.items.map((ep, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setMethod(ep.method);
                        setPath(ep.path);
                        if (ep.defaultBody !== undefined) {
                          setBody(ep.defaultBody);
                        }
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all ${
                        method === ep.method && path === ep.path 
                          ? 'bg-emerald-500/10 border-emerald-500/50' 
                          : 'bg-muted/50 border-border hover:border-foreground/30'
                      }`}
                    >
                      <span className={`text-[10px] font-bold w-10 ${methodColors[ep.method]}`}>{ep.method}</span>
                      <span className={`text-xs truncate ${method === ep.method && path === ep.path ? 'text-emerald-400 font-medium' : 'text-muted-foreground'}`}>
                        {ep.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* URL Input */}
              <div className="flex rounded-xl overflow-hidden border border-border focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500/50 transition-all">
                <select 
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className={`bg-muted px-4 py-3 text-sm font-bold outline-none border-r border-border ${methodColors[method] || 'text-foreground'}`}
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
                <input 
                  type="text"
                  value={path}
                  onChange={(e) => setPath(e.target.value)}
                  className="flex-1 bg-background px-4 py-3 text-sm font-mono text-foreground outline-none"
                  placeholder="/api/..."
                />
              </div>

              {/* Request Body */}
              {method !== 'GET' && method !== 'DELETE' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Request Body (JSON)</label>
                  </div>
                  <div className="h-48 rounded-xl border border-border overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/50 transition-all">
                    <Editor
                      height="100%"
                      defaultLanguage="json"
                      theme={theme === 'dark' ? 'vs-dark' : 'light'}
                      value={body}
                      onChange={(value) => setBody(value || '')}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        lineNumbers: 'off',
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        padding: { top: 12, bottom: 12 },
                        formatOnPaste: true,
                      }}
                    />
                  </div>
                </div>
              )}

              <Button
                onClick={handleTest}
                disabled={loading}
                variant="primary"
                size="lg"
                fullWidth
                className="py-4 shadow-lg shadow-emerald-500/20"
              >
                {loading ? <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <Play size={18} fill="currentColor" />}
                发送请求
              </Button>
            </div>
          </Card>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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

        <div className="xl:col-span-7 bg-card border border-border rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[600px]">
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
