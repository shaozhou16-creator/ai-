
import React from 'react';
import { Subject } from '../types';

interface SubjectSelectorProps {
  onSelect: (sub: Subject) => void;
  onResume: (sub: Subject) => void;
}

const SubjectSelector: React.FC<SubjectSelectorProps> = ({ onSelect, onResume }) => {
  const subjects = [
    { 
      id: Subject.MATH, 
      name: '数学逻辑识别', 
      icon: '📐', 
      desc: '精准公式推导与复杂几何识别', 
      color: 'from-blue-500 to-indigo-600',
    },
    { 
      id: Subject.ENGLISH, 
      name: '英语专项提分', 
      icon: '🔤', 
      desc: '单词阅读、真题语境自动转换', 
      color: 'from-violet-500 to-fuchsia-600',
    },
    { 
      id: Subject.CS_408, 
      name: '408 计算机考研', 
      icon: '💻', 
      desc: '全栈计算机学科知识点深度解析', 
      color: 'from-slate-700 to-slate-900',
    },
    { 
      id: Subject.OTHERS, 
      name: '通用百科模式', 
      icon: '📚', 
      desc: '公考、法学、理综题库通用', 
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  const sessions = JSON.parse(localStorage.getItem('INTELMIND_SESSIONS_V2') || '{}');

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col space-y-1">
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">你好, 学霸 🚀</span>
        <p className="text-slate-400 text-sm font-medium">今天想攻克哪一门学科？</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {subjects.map((sub) => {
          const hasHistory = !!sessions[sub.id];
          
          return (
            <div key={sub.id} className="relative active:scale-98 transition-all">
              <button 
                onClick={() => onSelect(sub.id)}
                className="w-full text-left bg-white p-5 rounded-[2rem] border border-slate-50 shadow-sm flex items-center space-x-5"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sub.color} flex items-center justify-center text-2xl text-white shadow-lg`}>
                  {sub.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-extrabold text-slate-800">{sub.name}</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{sub.desc}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                </div>
              </button>
              
              {hasHistory && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onResume(sub.id); }}
                  className="absolute -top-2 right-4 px-3 py-1 bg-orange-500 text-white text-[9px] font-bold rounded-full shadow-lg border-2 border-white animate-pulse"
                >
                  继续上次进度
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center space-x-4">
         <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-lg">💡</div>
         <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
           数据保存在本地设备中，上传清晰的 PDF 或图片可获得更精准的 AI 识别。
         </p>
      </div>
    </div>
  );
};

export default SubjectSelector;
