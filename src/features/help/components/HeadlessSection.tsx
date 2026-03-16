import React from 'react';
import { motion } from 'motion/react';
import { Terminal, Code2, BookOpen } from 'lucide-react';

export const HeadlessSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <Terminal size={24} /> API 与 Headless (无界面) 模式
    </h3>
    <div className="bg-card border border-border rounded-3xl overflow-hidden">
      <div className="p-8 border-b border-border">
        <p className="text-muted-foreground leading-relaxed">
          仿真器提供完整的 REST API，允许自动化测试脚本在不打开浏览器的情况下控制仿真器状态。
          <span className="text-emerald-500 font-bold ml-2">该模式同时支持 TCP 和 RTU 协议。</span>
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <Terminal size={16} className="text-emerald-400" />
            <strong>API 控制台：</strong> 您可以使用左侧导航栏的“API 控制台”直接在浏览器中测试这些接口，支持语法高亮和自动填充。
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <BookOpen size={16} className="text-blue-400" />
            <strong>OpenAPI 文档：</strong> 访问 <a href="/api/docs" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">/api/docs</a> 查看完整的 Swagger 交互式接口文档。
          </p>
        </div>
      </div>
      <div className="p-8 space-y-8">
        <div>
          <h4 className="text-sm font-bold text-muted-foreground/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Code2 size={14} /> 核心 API 接口
          </h4>
          <div className="space-y-3">
            {[
              { method: 'GET', path: '/api/slaves', desc: '获取所有从站当前数据状态' },
              { method: 'POST', path: '/api/slaves/:id/registers', desc: '写入指定从站的寄存器', payload: '{ "address": 0, "value": 100 }' },
              { method: 'POST', path: '/api/slaves/:id/coils', desc: '写入指定从站的线圈', payload: '{ "address": 0, "value": true }' },
              { method: 'POST', path: '/api/config', desc: '更新全局通讯配置' },
            ].map((api, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-muted/50 rounded-xl border border-border">
                <span className={`text-[10px] font-black px-2 py-1 rounded w-fit ${api.method === 'GET' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {api.method}
                </span>
                <code className="text-sm font-mono text-foreground/80">{api.path}</code>
                <span className="text-xs text-muted-foreground/60 md:ml-auto">{api.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-muted-foreground/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Terminal size={14} /> 自动化测试示例 (Python)
          </h4>
          <p className="text-xs text-muted-foreground mb-4">
            注意：示例中的端口 <code>3000</code> 是默认的 Web 服务端口。如果您在 <code>.env</code> 文件中修改了 <code>WEB_PORT</code>，请相应替换。
          </p>
          <pre className="bg-muted p-6 rounded-2xl border border-border font-mono text-xs leading-relaxed overflow-x-auto text-emerald-500/80">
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
);
