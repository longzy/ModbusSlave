import React from 'react';
import { motion } from 'motion/react';
import { Zap } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';

export const QuickStartSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <div className="prose prose-invert max-w-none">
      <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
        <Zap size={24} /> 快速开始
      </h3>
      <div className="grid grid-cols-1 gap-6">
        <Card title="1. 启动服务" subtitle="协议与端口配置">
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            系统支持 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">TCP</code> 和 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">RTU</code> 协议。默认开启 TCP 监听端口 5020。您可以在左侧导航栏的“系统设置”中随时切换协议、修改端口或配置串口参数。
          </p>
        </Card>
        <Card title="2. 配置从站" subtitle="多设备模拟">
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            默认从站 ID 为 <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">1</code>。您可以在左侧边栏底部点击“+”添加更多虚拟设备，每个设备拥有独立的数据区、仿真规则和快照。
          </p>
        </Card>
        <Card title="3. 交互测试" subtitle="主站连接">
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            使用任何标准的 Modbus 主站工具（如 Modscan、Modbus Poll、QModMaster 或您自定义的脚本）连接到本机的 5020 端口，即可进行寄存器和线圈的读写测试。
          </p>
        </Card>
        <Card title="4. 深度调试" subtitle="报文与协议分析">
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            前往“系统日志”页面，您可以实时抓取每一帧原始报文。通过内置的协议树解析功能，您可以直观地查看功能码、地址和数据负载，快速定位通讯故障。
          </p>
        </Card>
      </div>
    </div>
  </motion.div>
);
