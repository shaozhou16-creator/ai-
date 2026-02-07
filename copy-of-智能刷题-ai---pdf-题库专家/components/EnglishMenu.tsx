
import React from 'react';

interface EnglishMenuProps {
  onStartQuiz: () => void;
  onOpenTool: () => void;
  onBack: () => void;
}

const EnglishMenu: React.FC<EnglishMenuProps> = ({ onStartQuiz, onOpenTool, onBack }) => {
  return (
    <div className="space-y-6 pt-4 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="text-center space-y-2 mb-10">
        <h2 className="text-3xl font-black text-slate-900 tracking-tightest italic underline decoration-indigo-500 decoration-4">英语专项训练</h2>
        <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em]">智能语言学习终端</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* PDF 转换 */}
        <button 
          onClick={onOpenTool}
          className="group w-full p-8 bg-white border border-slate-100 rounded-[2.8rem] shadow-sm flex items-center space-x-6 active:scale-95 transition-all hover:border-emerald-200 hover:shadow-emerald-50 hover:shadow-xl"
        >
          <div className="w-16 h-16 rounded-[1.6rem] bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-3xl shadow-lg text-white group-hover:rotate-12 transition-transform">
            📄
          </div>
          <div className="text-left flex-1">
            <div className="font-black text-xl text-slate-800">PDF 文本精准提取</div>
            <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">从文档中提取纯净文本资料</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-full text-slate-300 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7-7 7" /></svg>
          </div>
        </button>

        {/* 单词刷题 */}
        <button 
          onClick={onStartQuiz}
          className="group w-full p-8 bg-white border border-slate-100 rounded-[2.8rem] shadow-sm flex items-center space-x-6 active:scale-95 transition-all hover:border-indigo-200 hover:shadow-indigo-50 hover:shadow-xl"
        >
          <div className="w-16 h-16 rounded-[1.6rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl shadow-lg text-white group-hover:-rotate-12 transition-transform">
            📝
          </div>
          <div className="text-left flex-1">
            <div className="font-black text-xl text-slate-800">单词 PDF 智能练习</div>
            <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">自动识别词汇并生成发音题库</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-full text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7-7 7" /></svg>
          </div>
        </button>
      </div>

      <div className="p-6 bg-indigo-50/50 rounded-[2.5rem] border border-indigo-100 text-center">
         <p className="text-[10px] text-indigo-600 font-black leading-relaxed italic">
           提示：上传 PDF 后，AI 将自动分析其中的英文词汇、释义及例句。
         </p>
      </div>

      <button onClick={onBack} className="w-full py-6 text-slate-400 font-black text-sm hover:text-indigo-600 transition-colors flex items-center justify-center space-x-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        <span>返回科目选择</span>
      </button>
    </div>
  );
};

export default EnglishMenu;
