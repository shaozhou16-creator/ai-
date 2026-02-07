
import React from 'react';
import { CS408Sub } from '../types';

interface CS408MenuProps {
  onSelect: (sub: CS408Sub) => void;
  onBack: () => void;
}

const CS408Menu: React.FC<CS408MenuProps> = ({ onSelect, onBack }) => {
  const subs = [
    { id: CS408Sub.DS, name: '数据结构', icon: '🔗', desc: '线性表、树、图、算法复杂度分析', color: 'from-orange-500 to-red-600' },
    { id: CS408Sub.CO, name: '计算机组成原理', icon: '🔌', desc: '指令系统、存储器层次、总线、I/O', color: 'from-blue-600 to-indigo-700' },
    { id: CS408Sub.OS, name: '操作系统', icon: '⚙️', desc: '进程管理、内存分配、文件系统安全', color: 'from-emerald-600 to-teal-700' },
    { id: CS408Sub.CN, name: '计算机网络', icon: '🌐', desc: 'TCP/IP 协议栈、子网划分、交换路由', color: 'from-purple-600 to-violet-700' },
  ];

  const sessions = JSON.parse(localStorage.getItem('INTELMIND_SESSIONS_V1') || '{}');

  return (
    <div className="space-y-6 pt-4 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-2xl font-black text-slate-900">408 计算机考研专业课</h2>
        <p className="text-slate-400 text-sm font-bold italic">请点击需要开启练习的学科模块</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {subs.map((sub) => {
          const hasHistory = !!sessions[sub.id];
          return (
            <div key={sub.id} className="relative group">
              <button 
                onClick={() => onSelect(sub.id)}
                className="w-full p-6 bg-white border border-slate-100 rounded-[2.2rem] shadow-sm flex items-center space-x-5 active:scale-95 transition-all hover:border-indigo-100 hover:shadow-lg"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sub.color} flex items-center justify-center text-3xl shadow-lg text-white shrink-0`}>
                  {sub.icon}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <div className="font-black text-lg text-slate-800">{sub.name}</div>
                  <div className="text-[11px] text-slate-400 font-bold mt-0.5 leading-snug truncate">{sub.desc}</div>
                </div>
              </button>
              {hasHistory && (
                <div className="absolute top-3 right-5 px-3 py-1 bg-amber-400 text-white text-[9px] font-black rounded-full uppercase tracking-tighter shadow-sm">上次练习中...</div>
              )}
            </div>
          );
        })}
      </div>

      <button onClick={onBack} className="w-full py-6 text-slate-400 font-black text-sm hover:text-indigo-600 transition-colors flex items-center justify-center space-x-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        <span>返回主控制台</span>
      </button>
    </div>
  );
};

export default CS408Menu;
