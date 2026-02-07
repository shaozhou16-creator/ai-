
import React, { useState } from 'react';
import FileUploader from './FileUploader';
import { convertPDFToText } from '../services/geminiService';

interface EnglishPDFToolProps {
  onBack: () => void;
  maxSizeLimit: number;
}

const EnglishPDFTool: React.FC<EnglishPDFToolProps> = ({ onBack, maxSizeLimit }) => {
  const [file, setFile] = useState<{data: string, mime: string} | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const text = await convertPDFToText(file);
      setResultText(text);
    } catch (e) {
      alert("转换由于网络繁忙失败，请稍后重试。");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadTxt = () => {
    if (!resultText) return;
    const element = document.createElement("a");
    const fileBlob = new Blob([resultText], {type: 'text/plain'});
    element.href = URL.createObjectURL(fileBlob);
    element.download = `智学大脑_提取文本_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="space-y-6 pt-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center space-x-3 mb-6">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full text-slate-600 active:scale-90 transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-black text-slate-900">PDF 精准文本转换</h2>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <p className="text-sm text-slate-500 font-bold leading-relaxed">请上传您的英语 PDF 资料，AI 将自动识别并还原纯文本内容，方便您随时整理和复习。</p>
        
        <FileUploader 
          onFilesSelect={(files) => {
            if (files.length > 0) {
              setFile({ data: files[0].data, mime: files[0].mime });
            } else {
              setFile(null);
            }
          }} 
          isProcessing={isProcessing} 
          title="点击或拖拽上传 PDF" 
          maxSizeLimit={maxSizeLimit}
        />

        <button 
          onClick={handleConvert}
          disabled={!file || isProcessing}
          className={`w-full py-4 rounded-2xl font-black transition-all ${file && !isProcessing ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:scale-[1.02]' : 'bg-slate-100 text-slate-300'}`}
        >
          {isProcessing ? '正在为您极速提取中...' : '立即提取文本'}
        </button>
      </div>

      {resultText && (
        <div className="bg-slate-900 rounded-[2.5rem] p-8 space-y-6 animate-in zoom-in-95">
          <div className="flex items-center justify-between">
            <span className="text-white/40 text-[10px] font-black uppercase tracking-widest italic">提取结果预览</span>
            <button onClick={downloadTxt} className="px-4 py-2 bg-indigo-600 text-white text-xs font-black rounded-xl shadow-lg hover:bg-indigo-500 transition-colors">下载 .TXT 文件</button>
          </div>
          <div className="max-h-60 overflow-y-auto bg-white/5 rounded-2xl p-6 text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed border border-white/5 custom-scrollbar">
            {resultText}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnglishPDFTool;
