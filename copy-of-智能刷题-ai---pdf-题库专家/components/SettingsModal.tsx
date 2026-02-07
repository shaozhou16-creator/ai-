
import React, { useState, useEffect } from 'react';
import { AIModelType } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  explanationDepth: 'standard' | 'deep';
  setExplanationDepth: (depth: 'standard' | 'deep') => void;
  maxFileSizeLimit: number;
  setMaxFileSizeLimit: (limit: number) => void;
  onDeleteSession: (subject: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, explanationDepth, setExplanationDepth, maxFileSizeLimit, setMaxFileSizeLimit, onDeleteSession 
}) => {
  const [usage, setUsage] = useState(0);
  const [selectedModel, setSelectedModel] = useState<AIModelType>('Gemini');
  const maxUsage = 500;

  useEffect(() => {
    if (isOpen) {
      const u = parseInt(localStorage.getItem('INTELMIND_API_USAGE') || '0');
      setUsage(u);
      const m = localStorage.getItem('INTELMIND_MODEL') as AIModelType;
      if (m) setSelectedModel(m);
    }
  }, [isOpen]);

  const handleOpenSystemKeyPicker = async () => {
    try {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
      } else {
        alert("当前环境不支持原生密钥选择，请通过环境变量注入 API_KEY。");
      }
    } catch (e) {
      console.error("Failed to open key picker", e);
    }
  };

  if (!isOpen) return null;

  const usagePercent = Math.min(100, (usage / maxUsage) * 100);
  const getUsageColor = () => {
    if (usagePercent < 50) return 'bg-emerald-500';
    if (usagePercent < 80) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const handleModelChange = (m: AIModelType) => {
    setSelectedModel(m);
    localStorage.setItem('INTELMIND_MODEL', m);
  };

  const savedSessions = JSON.parse(localStorage.getItem('INTELMIND_SESSIONS_V2') || '{}');
  const subjectsWithData = Object.keys(savedSessions);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-sm rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        <div className="px-10 pt-10 pb-6 flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="text-3xl font-black text-slate-900 italic">控制台</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">系统设置与资源管理</p>
          </div>
          <button onClick={onClose} className="p-4 bg-slate-50 rounded-full active:scale-90 transition-all hover:bg-slate-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="px-10 pb-10 space-y-8 overflow-y-auto custom-scrollbar flex-1">
          {/* API 密钥管理 */}
          <div className="space-y-4">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">云端接口认证</label>
            <button 
              onClick={handleOpenSystemKeyPicker}
              className="w-full py-4 px-6 bg-indigo-600 text-white rounded-2xl font-black text-xs shadow-lg shadow-indigo-200 flex items-center justify-center space-x-2 active:scale-[0.98] transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
              <span>配置 Google Cloud 密钥</span>
            </button>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              className="block text-center text-[9px] text-indigo-500 font-bold underline"
            >
              了解计费文档与密钥获取
            </a>
          </div>

          {/* API 使用量提醒 */}
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">接口调用统计</label>
              <span className={`text-[10px] font-bold ${usagePercent > 80 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`}>
                {usage} / {maxUsage}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-1000 ${getUsageColor()}`} style={{ width: `${usagePercent}%` }} />
            </div>
          </div>

          {/* 模型切换 */}
          <div className="space-y-4">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">智能引擎</label>
            <div className="grid grid-cols-2 gap-2">
              {['Gemini', 'Deepseek', 'Qwen', 'Doubao'].map((m) => (
                <button 
                  key={m} 
                  onClick={() => handleModelChange(m as AIModelType)}
                  className={`py-3 px-4 rounded-2xl text-[10px] font-black border-2 transition-all ${selectedModel === m ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-50 text-slate-300'}`}
                >
                  {m === 'Gemini' ? '⚡ Flash (极速)' : m}
                </button>
              ))}
            </div>
          </div>

          {/* 推理强度 */}
          <div className="space-y-4">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">推理强度</label>
            <div className="flex bg-slate-100 p-1.5 rounded-[1.8rem] space-x-1.5">
              <button onClick={() => setExplanationDepth('standard')} className={`flex-1 py-3 rounded-2xl font-black text-[10px] transition-all ${explanationDepth === 'standard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>极速模式</button>
              <button onClick={() => setExplanationDepth('deep')} className={`flex-1 py-3 rounded-2xl font-black text-[10px] transition-all ${explanationDepth === 'deep' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400'}`}>深度推导</button>
            </div>
          </div>

          {/* 项目信息 */}
          <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-3">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Ready</span>
             </div>
             <div className="text-[9px] font-bold text-slate-500 leading-relaxed italic">
               IntelMind AI v2.5.0 <br/>
               API Key Managed via Env Vars or Picker.
             </div>
          </div>

          {/* 存档管理 */}
          <div className="space-y-4">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">本地存档管理</label>
            <div className="space-y-2">
              {subjectsWithData.length > 0 ? subjectsWithData.map(sub => (
                <div key={sub} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="font-black text-slate-700 text-[10px] uppercase">{sub}</span>
                  <button onClick={() => { if(confirm(`清除 [${sub}] 吗？`)) onDeleteSession(sub); }} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              )) : (
                <div className="text-center py-4 text-slate-300 font-bold text-[10px] italic">暂无本地数据</div>
              )}
            </div>
          </div>
        </div>

        <div className="p-10 bg-slate-50/50 shrink-0">
           <button onClick={onClose} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black shadow-xl">保存并应用</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
