import React from 'react';
import { motion } from 'motion/react';
import { WifiOff, AlertTriangle, Activity } from 'lucide-react';
import { Card } from '../../../components/ui/Layout';

export const NetworkStressSection = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
    <h3 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
      <WifiOff size={24} /> 网络与异常模拟 (Network Stress)
    </h3>
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">
        在真实的工业现场环境中，网络通讯往往是不稳定的。为了测试上位机（主站）的容错和重连机制，本仿真器提供了强大的网络压力和异常模拟功能。
      </p>

      <div className="grid grid-cols-1 gap-6">
        <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
          <div className="p-4 bg-orange-500/10 text-orange-400 rounded-xl h-fit shrink-0">
            <Activity size={28} />
          </div>
          <div>
            <h4 className="text-lg font-bold text-foreground">网络延迟与抖动 (Latency & Jitter)</h4>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              模拟网络拥堵导致的报文延迟到达。
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
              <li><strong>均匀抖动 (Uniform)</strong>：在设定的最小和最大延迟时间（毫秒）之间随机波动。</li>
              <li><strong>震荡抖动 (Oscillating)</strong>：延迟时间呈正弦波规律周期性变化，模拟周期性的网络拥塞。</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
          <div className="p-4 bg-red-500/10 text-red-400 rounded-xl h-fit shrink-0">
            <WifiOff size={28} />
          </div>
          <div>
            <h4 className="text-lg font-bold text-foreground">丢包与断流 (Packet Loss & Disconnects)</h4>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              测试主站的超时重传和断线重连逻辑。
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
              <li><strong>随机丢包 (Packet Loss)</strong>：按设定的概率（%）直接丢弃收到的请求报文，不作任何响应。</li>
              <li><strong>突发丢包 (Burst Loss)</strong>：一旦触发丢包，将连续丢弃指定数量的报文，模拟网络瞬断。</li>
              <li><strong>随机断开 (Disconnect)</strong>：按概率主动断开 TCP 连接，强制主站重新发起三次握手。</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-6 p-6 bg-card border border-border rounded-2xl">
          <div className="p-4 bg-yellow-500/10 text-yellow-400 rounded-xl h-fit shrink-0">
            <AlertTriangle size={28} />
          </div>
          <div>
            <h4 className="text-lg font-bold text-foreground">协议层异常 (Modbus Exceptions)</h4>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              除了物理层/网络层的异常，还可以模拟 Modbus 协议层的标准错误码响应。
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground/70 list-disc list-inside">
              <li><strong>非法功能码 (0x01)</strong>：按概率返回不支持该操作的错误。</li>
              <li><strong>非法数据地址 (0x02)</strong>：按概率返回地址越界错误。</li>
              <li><strong>非法数据值 (0x03)</strong>：按概率返回写入值不合法的错误。</li>
              <li><strong>从站设备故障 (0x04)</strong>：按概率返回设备内部故障错误。</li>
              <li><strong>从站设备忙 (0x06)</strong>：按概率返回设备正忙，拒绝处理请求。</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);
