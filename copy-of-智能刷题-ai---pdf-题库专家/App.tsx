
import React, { useState, useEffect } from 'react';
import { AppState, Question, QuizSession, Subject, CS408Sub, EnglishQuizMode } from './types';
import FileUploader from './components/FileUploader';
import QuestionCard from './components/QuestionCard';
import SettingsModal from './components/SettingsModal';
import SubjectSelector from './components/SubjectSelector';
import CS408Menu from './components/CS408Menu';
import EnglishMenu from './components/EnglishMenu';
import EnglishPDFTool from './components/EnglishPDFTool';
import { extractQuestions } from './services/geminiService';

const SESSIONS_KEY = 'INTELMIND_SESSIONS_V2';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SUBJECT_SELECT);
  const [currentSubject, setCurrentSubject] = useState<Subject | CS408Sub | null>(null);
  const [qFiles, setQFiles] = useState<any[]>([]);
  const [sFiles, setSFiles] = useState<any[]>([]);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [explanationDepth, setExplanationDepth] = useState<'standard' | 'deep'>('deep');
  const [confirmedQuestionIds, setConfirmedQuestionIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // 自动检测是否从 PWA 启动
    const isPWA = window.matchMedia('(display-mode: standalone)').matches;
    if (isPWA) console.log("Running in standalone App mode");
  }, []);

  const resetUploadState = () => {
    setQFiles([]);
    setSFiles([]);
  };

  const handleSubjectSelect = (s: Subject | CS408Sub) => {
    resetUploadState();
    setCurrentSubject(s);
    if (s === Subject.ENGLISH) setAppState(AppState.ENGLISH_MENU);
    else if (s === Subject.CS_408) setAppState(AppState.CS408_MENU);
    else setAppState(AppState.HOME);
    
    // 触觉反馈 (如果支持)
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  const goBack = () => {
    if (appState === AppState.QUIZ || appState === AppState.RESULTS) {
       setAppState(AppState.SUBJECT_SELECT);
    } else if (appState === AppState.HOME || appState === AppState.ENGLISH_MENU || appState === AppState.CS408_MENU) {
      setAppState(AppState.SUBJECT_SELECT);
    } else if (appState === AppState.TXT_CONVERTER) {
      setAppState(AppState.ENGLISH_MENU);
    } else {
      setAppState(AppState.SUBJECT_SELECT);
    }
  };

  const startProcessing = async () => {
    if (qFiles.length === 0 || !currentSubject) return;
    setIsUploadOpen(false);
    setAppState(AppState.PROCESSING);
    
    try {
      const extracted = await extractQuestions(qFiles, sFiles, currentSubject as string);
      const newSession: QuizSession = {
        questions: extracted,
        currentQuestionIndex: 0,
        userAnswers: {},
        isFinished: false,
        score: 0,
        subject: currentSubject,
        englishMode: currentSubject === Subject.ENGLISH ? EnglishQuizMode.EN_TO_ZH : undefined
      };
      setSession(newSession);
      
      const all = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
      all[currentSubject] = newSession;
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(all));
      
      setConfirmedQuestionIds(new Set());
      setAppState(AppState.QUIZ);
    } catch (error) {
      alert("AI 引擎报告：解析文档逻辑过于复杂，请重试。");
      setAppState(AppState.HOME);
    }
  };

  const resumeSession = (subject: Subject | CS408Sub) => {
    const all = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
    if (all[subject]) {
      setSession(all[subject]);
      setConfirmedQuestionIds(new Set());
      setAppState(AppState.QUIZ);
    }
  };

  const MagicUploadDrawer = () => (
    <div className={`fixed inset-0 z-[100] transition-all duration-500 ${isUploadOpen ? 'visible' : 'invisible'}`}>
      <div className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity ${isUploadOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsUploadOpen(false)} />
      <div className={`absolute bottom-0 inset-x-0 bg-white rounded-t-[3.5rem] p-8 pb-14 shadow-2xl transition-transform duration-500 transform ${isUploadOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="w-16 h-1.5 bg-slate-100 rounded-full mx-auto mb-10" />
        <div className="max-w-md mx-auto space-y-8">
          <div className="text-center">
            <h4 className="text-2xl font-black text-slate-900 tracking-tight">导入题库数据</h4>
            <p className="text-slate-400 text-xs font-bold mt-2 uppercase tracking-widest">支持 PDF / 图片 自动逻辑对齐</p>
          </div>
          <div className="space-y-4">
            <FileUploader onFilesSelect={setQFiles} isProcessing={false} title="上传题目文件" maxSizeLimit={50} colorScheme="indigo" />
            <FileUploader onFilesSelect={setSFiles} isProcessing={false} title="上传解析参考 (可选)" maxSizeLimit={50} colorScheme="emerald" />
          </div>
          <button 
            onClick={startProcessing} 
            disabled={qFiles.length === 0}
            className={`w-full py-6 rounded-[2rem] font-black shadow-2xl flex items-center justify-center space-x-2 active:scale-95 transition-all ${qFiles.length > 0 ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-slate-50 text-slate-300'}`}
          >
            {qFiles.length > 0 ? `开始智能识别` : '请先上传文件'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-screen bg-white">
      {/* APP Header */}
      <header className="shrink-0 safe-top bg-white/90 backdrop-blur-xl sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-slate-50">
        <div className="flex items-center space-x-4">
          {appState !== AppState.SUBJECT_SELECT && (
            <button onClick={goBack} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 active:scale-90 transition-all">
               <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>
          )}
          <div className="flex flex-col">
            <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none">
              {appState === AppState.QUIZ ? '智能刷题' : appState === AppState.SUBJECT_SELECT ? '智学大脑 AI' : '练习准备'}
            </h1>
            {appState === AppState.QUIZ && session && (
               <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-1">
                 正在攻克: {session.subject}
               </span>
            )}
          </div>
        </div>
        <button onClick={() => setIsSettingsOpen(true)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 active:scale-90 transition-all text-slate-400">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="scroll-area">
        <div className="p-6">
          {appState === AppState.SUBJECT_SELECT && <SubjectSelector onSelect={handleSubjectSelect} onResume={resumeSession} />}
          
          {appState === AppState.HOME && (
             <div className="flex flex-col items-center justify-center py-16 space-y-10 animate-in fade-in zoom-in-95 duration-500">
                <div className="relative">
                   <div className="w-40 h-40 bg-indigo-50 rounded-[3rem] flex items-center justify-center text-6xl shadow-inner">📚</div>
                   <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white rounded-2xl shadow-xl flex items-center justify-center text-xl animate-bounce">✨</div>
                </div>
                <div className="text-center space-y-3">
                   <h2 className="text-3xl font-black text-slate-900 tracking-tight">上传您的题库</h2>
                   <p className="text-slate-400 text-sm font-bold px-10 leading-relaxed uppercase tracking-widest">AI 将提取公式、代码及详细解析</p>
                </div>
                <button onClick={() => setIsUploadOpen(true)} className="w-full max-w-xs py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-lg shadow-2xl shadow-indigo-100 active:scale-95 transition-all">立即导入文档</button>
             </div>
          )}

          {appState === AppState.PROCESSING && (
            <div className="flex flex-col items-center justify-center py-24 space-y-10">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-8 border-slate-50 rounded-full" />
                <div className="absolute inset-0 border-8 border-t-indigo-600 rounded-full animate-spin" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-black text-slate-900 italic">引擎加载中</h3>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-3">正在构建深度逻辑对齐图谱...</p>
              </div>
            </div>
          )}

          {appState === AppState.QUIZ && session && (
            <QuestionCard 
              question={session.questions[session.currentQuestionIndex]}
              onAnswer={(l) => {
                const updated = { ...session, userAnswers: { ...session.userAnswers, [session.questions[session.currentQuestionIndex].id]: l } };
                setSession(updated);
              }}
              selectedAnswer={session.userAnswers[session.questions[session.currentQuestionIndex].id]}
              isConfirmed={confirmedQuestionIds.has(session.questions[session.currentQuestionIndex].id)}
              isDeepThinking={explanationDepth === 'deep'}
              onConfirm={() => setConfirmedQuestionIds(new Set(confirmedQuestionIds).add(session.questions[session.currentQuestionIndex].id))}
              progress={{ current: session.currentQuestionIndex + 1, total: session.questions.length }}
              onNext={() => setSession({...session, currentQuestionIndex: Math.min(session.questions.length-1, session.currentQuestionIndex+1)})}
              onPrev={() => setSession({...session, currentQuestionIndex: Math.max(0, session.currentQuestionIndex-1)})}
              onFinish={() => setAppState(AppState.RESULTS)}
            />
          )}

          {appState === AppState.ENGLISH_MENU && <EnglishMenu onStartQuiz={() => setAppState(AppState.HOME)} onOpenTool={() => setAppState(AppState.TXT_CONVERTER)} onBack={goBack} />}
          {appState === AppState.CS408_MENU && <CS408Menu onSelect={handleSubjectSelect} onBack={goBack} />}
          {appState === AppState.RESULTS && (
             <div className="flex flex-col items-center space-y-12 py-16 animate-in fade-in slide-in-from-bottom-10">
                <div className="text-9xl">🏆</div>
                <div className="text-center space-y-3">
                   <h2 className="text-4xl font-black text-slate-900 italic">通关达成!</h2>
                   <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">知识图谱已更新 · 本次练习已存档</p>
                </div>
                <button onClick={() => setAppState(AppState.SUBJECT_SELECT)} className="w-full max-w-xs py-6 bg-slate-900 text-white rounded-[2rem] font-black shadow-2xl active:scale-95 transition-all">返回主控制台</button>
             </div>
          )}
          {appState === AppState.TXT_CONVERTER && <EnglishPDFTool onBack={() => setAppState(AppState.ENGLISH_MENU)} maxSizeLimit={50} />}
        </div>
      </main>

      {/* APP Bottom Navigation */}
      <footer className="shrink-0 safe-bottom bg-white/95 backdrop-blur-2xl border-t border-slate-50 flex items-center justify-around py-4 px-8 z-50">
        <button onClick={() => setAppState(AppState.SUBJECT_SELECT)} className={`relative flex flex-col items-center space-y-1.5 transition-all ${appState === AppState.SUBJECT_SELECT ? 'tab-active' : 'text-slate-300'}`}>
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3L4 9V21H20V9L12 3Z" /></svg>
          <span className="text-[9px] font-black uppercase tracking-widest">学习中心</span>
        </button>
        <button onClick={() => setIsUploadOpen(true)} className="w-14 h-14 bg-indigo-600 rounded-[1.4rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-200 active:scale-90 transition-all -mt-10 border-4 border-white">
           <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
        </button>
        <button onClick={() => setIsSettingsOpen(true)} className={`relative flex flex-col items-center space-y-1.5 transition-all ${isSettingsOpen ? 'tab-active' : 'text-slate-300'}`}>
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M12 15.5C14.2091 15.5 16 13.7091 16 11.5C16 9.29086 14.2091 7.5 12 7.5C9.79086 7.5 8 9.29086 8 11.5C8 13.7091 9.79086 15.5 12 15.5Z" /><path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM12 4V5.5M12 18.5V20M18.5 12H20M4 12H5.5" /></svg>
          <span className="text-[9px] font-black uppercase tracking-widest">系统偏好</span>
        </button>
      </footer>

      <MagicUploadDrawer />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        explanationDepth={explanationDepth} 
        setExplanationDepth={setExplanationDepth} 
        maxFileSizeLimit={50} 
        setMaxFileSizeLimit={() => {}} 
        onDeleteSession={(sub) => {
          const all = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}');
          delete all[sub];
          localStorage.setItem(SESSIONS_KEY, JSON.stringify(all));
        }}
      />
    </div>
  );
};

export default App;
