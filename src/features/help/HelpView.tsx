import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Terminal, LayoutDashboard, Code2, Zap, Activity, Monitor, LayoutTemplate, Network, ChevronRight } from 'lucide-react';
import { QuickStartSection } from './components/QuickStartSection';
import { FeaturesSection } from './components/FeaturesSection';
import { MonitoringSection } from './components/MonitoringSection';
import { TemplatesSection } from './components/TemplatesSection';
import { ScriptingSection } from './components/ScriptingSection';
import { RtuModeSection } from './components/RtuModeSection';
import { HeadlessSection } from './components/HeadlessSection';
import { NetworkStressSection } from './components/NetworkStressSection';
import { ProtocolSection } from './components/ProtocolSection';
import { WifiOff } from 'lucide-react';

export const HelpView = () => {
  const [activeSection, setActiveSection] = useState('quick-start');

  const sections = [
    { id: 'quick-start', label: '快速开始', icon: Zap },
    { id: 'features', label: '功能模块', icon: LayoutDashboard },
    { id: 'monitoring', label: '监控与视图', icon: Activity },
    { id: 'protocol', label: '报文抓包与分析', icon: Terminal },
    { id: 'templates', label: '资产模板与分组', icon: LayoutTemplate },
    { id: 'network-stress', label: '网络与异常模拟', icon: WifiOff },
    { id: 'scripting', label: '脚本化仿真 (高级)', icon: Code2 },
    { id: 'rtu-mode', label: 'RTU 模式', icon: Network },
    { id: 'headless', label: 'API 与 Headless', icon: Terminal },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-[calc(100vh-6rem)]"
    >
      <header className="mb-8 shrink-0">
        <h2 className="text-2xl font-bold tracking-tight">使用帮助</h2>
        <p className="text-muted-foreground mt-1">了解如何使用 MODBUS 从站仿真器进行测试与开发。</p>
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
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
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
          {activeSection === 'quick-start' && <QuickStartSection />}
          {activeSection === 'features' && <FeaturesSection />}
          {activeSection === 'monitoring' && <MonitoringSection />}
          {activeSection === 'protocol' && <ProtocolSection />}
          {activeSection === 'templates' && <TemplatesSection />}
          {activeSection === 'network-stress' && <NetworkStressSection />}
          {activeSection === 'scripting' && <ScriptingSection />}
          {activeSection === 'rtu-mode' && <RtuModeSection />}
          {activeSection === 'headless' && <HeadlessSection />}
        </div>
      </div>
    </motion.div>
  );
};
