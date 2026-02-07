
import React, { useState, useEffect, useRef } from 'react';
import { Question, EnglishQuizMode } from '../types';
import { getDeepAIExplanation } from '../services/geminiService';

interface QuestionCardProps {
  question: Question;
  onAnswer: (label: string) => void;
  selectedAnswer?: string;
  isConfirmed: boolean;
  englishMode?: EnglishQuizMode;
  isDeepThinking: boolean;
  onConfirm: () => void;
  progress: { current: number, total: number };
  onNext: () => void;
  onPrev: () => void;
  onFinish: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ 
  question, onAnswer, selectedAnswer, isConfirmed, englishMode, isDeepThinking, onConfirm, progress, onNext, onPrev, onFinish
}) => {
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const renderMath = () => {
    if (containerRef.current && (window as any).renderMathInElement) {
      (window as any).renderMathInElement(containerRef.current, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false}
        ],
        throwOnError: false
      });
    }
  };

  useEffect(() => {
    setAiExplanation(null);
    setLoadingAi(false);
    setTimeout(renderMath, 100);
  }, [question.id]);

  useEffect(() => {
    if (isConfirmed || aiExplanation) setTimeout(renderMath, 100);
  }, [isConfirmed, aiExplanation]);

  const loadDeepExplanation = async () => {
    setLoadingAi(true);
    try {
      const exp = await getDeepAIExplanation(question, selectedAnswer || "", isDeepThinking);
      setAiExplanation(exp);
    } catch (e) { 
      setAiExplanation("AI 深度解析生成失败。"); 
    } finally { 
      setLoadingAi(false); 
    }
  };

  const progressPercent = (progress.current / progress.total) * 100;

  return (
    <div ref={containerRef} className="flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-6 duration-500">
      <div className="w-full h-1 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div className="h-full bg-indigo-600 transition-all duration-700 ease-out" style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="flex justify-between items-center mb-6">
        <span className="bg-slate-900 text-white px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
          题目 {progress.current} / {progress.total}
        </span>
        {isConfirmed && (
          <span className={`px-4 py-1 rounded-full text-[10px] font-black border ${selectedAnswer === question.correctAnswer ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
            {selectedAnswer === question.correctAnswer ? '回答正确' : '回答有误'}
          </span>
        )}
      </div>

      <div className="bg-white p-8 md:p-10 rounded-[3rem] shadow-2xl shadow-indigo-100/30 border border-slate-50 mb-8 overflow-hidden">
        <div className="text-xl md:text-2xl font-black text-slate-800 leading-relaxed mb-10 text-center">
          {question.text}
        </div>

        <div className="grid grid-cols-1 gap-3">
          {question.options.map((opt) => {
            const isSelected = selectedAnswer === opt.label;
            const isCorrect = isConfirmed && opt.label === question.correctAnswer;
            const isWrong = isConfirmed && isSelected && opt.label !== question.correctAnswer;
            
            return (
              <button
                key={opt.label}
                disabled={isConfirmed}
                onClick={() => onAnswer(opt.label)}
                className={`w-full flex items-center p-5 border-2 rounded-3xl transition-all ${
                  isSelected ? 'border-indigo-600 bg-indigo-50/20' : 'border-slate-50 bg-slate-50/50 hover:bg-white'
                } ${isCorrect ? 'border-emerald-500 bg-emerald-50' : ''} ${isWrong ? 'border-rose-500 bg-rose-50' : ''}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black mr-4 text-xs ${isSelected ? 'bg-indigo-600 text-white' : 'bg-white text-slate-300 shadow-sm'}`}>
                  {opt.label}
                </div>
                <div className="flex-1 text-left font-bold text-slate-700">{opt.text}</div>
              </button>
            );
          })}
        </div>
      </div>

      {!isConfirmed ? (
        <button 
          onClick={onConfirm} 
          disabled={!selectedAnswer} 
          className={`w-full py-6 rounded-3xl font-black text-lg transition-all ${selectedAnswer ? 'bg-slate-900 text-white shadow-xl hover:-translate-y-1' : 'bg-slate-100 text-slate-300'}`}
        >
          查看解析内容
        </button>
      ) : (
        <div className="space-y-6">
          {/* 解析展示区域：优先展示 PDF 提取的 manualExplanation */}
          {(question.manualExplanation || aiExplanation) && (
            <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] text-sm leading-relaxed whitespace-pre-wrap border border-white/10 shadow-2xl animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest italic">
                  {aiExplanation ? 'AI 逻辑引擎深度补充' : '从解析 PDF 提取的详解'}
                </span>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/50">Logic Verified</span>
              </div>
              {aiExplanation || question.manualExplanation}
            </div>
          )}

          {!aiExplanation && (
             <button onClick={loadDeepExplanation} className="w-full py-4 border-2 border-dashed border-indigo-200 text-indigo-500 rounded-3xl font-black text-xs hover:bg-indigo-50 transition-colors">
               {loadingAi ? '正在生成更详细的 AI 推导过程...' : '💡 对解析不满意？开启 AI 深度长考'}
             </button>
          )}
          
          <div className="flex space-x-3 pt-4">
            <button onClick={onPrev} disabled={progress.current === 1} className="flex-1 py-5 bg-white border border-slate-100 text-slate-400 rounded-3xl font-black text-xs hover:bg-slate-50 disabled:opacity-30">← 上一题</button>
            <button onClick={progress.current === progress.total ? onFinish : onNext} className="flex-[2] py-5 bg-slate-900 text-white rounded-3xl font-black shadow-xl hover:-translate-y-1 transition-transform">
              {progress.current === progress.total ? '生成练习报告' : '下一题 →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
