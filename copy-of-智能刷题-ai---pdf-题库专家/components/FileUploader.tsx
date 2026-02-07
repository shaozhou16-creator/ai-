
import React, { useState, useEffect } from 'react';

interface FileData {
  data: string;
  mime: string;
  name: string;
  size: number;
}

interface FileUploaderProps {
  onFilesSelect: (files: FileData[]) => void;
  isProcessing: boolean;
  title?: string;
  maxSizeLimit: number;
  colorScheme?: 'indigo' | 'emerald';
}

const FileUploader: React.FC<FileUploaderProps> = ({ 
  onFilesSelect, 
  isProcessing, 
  title = "上传文件", 
  maxSizeLimit,
  colorScheme = 'indigo'
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<FileData[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // 当文件数量增加时，显示短暂的成功提示
  useEffect(() => {
    if (files.length > 0) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [files.length]);

  const handleFiles = (fileList: FileList) => {
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    const newFiles: FileData[] = [];
    const currentFileList = Array.from(fileList);
    
    currentFileList.forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        alert(`暂不支持文件格式: ${file.name}`);
        return;
      }
      
      if (file.size > maxSizeLimit * 1024 * 1024) {
        alert(`文件过大: ${file.name} (单文件上限 ${maxSizeLimit}MB)`);
        return;
      }
      
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        newFiles.push({ 
          data: base64, 
          mime: file.type, 
          name: file.name,
          size: file.size
        });
        
        if (newFiles.length === currentFileList.length) {
          const updated = [...files, ...newFiles];
          setFiles(updated);
          onFilesSelect(updated);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    onFilesSelect(updated);
  };

  const theme = colorScheme === 'indigo' 
    ? { border: 'border-indigo-500', bg: 'bg-indigo-50/50', text: 'text-indigo-600', iconBg: 'bg-indigo-100', dot: 'bg-indigo-500' }
    : { border: 'border-emerald-500', bg: 'bg-emerald-50/50', text: 'text-emerald-600', iconBg: 'bg-emerald-100', dot: 'bg-emerald-500' };

  return (
    <div className="space-y-3">
      <div 
        className={`relative group w-full p-6 border-2 border-dashed rounded-[2rem] transition-all duration-300 cursor-pointer flex flex-col items-center justify-center space-y-3 ${
          dragActive ? `${theme.border} ${theme.bg} scale-[1.02]` : 'border-slate-100 bg-slate-50/30 hover:border-slate-200 hover:bg-white'
        } ${files.length > 0 ? 'border-emerald-200 bg-emerald-50/10' : ''}`}
        onDragEnter={() => setDragActive(true)}
        onDragLeave={() => setDragActive(false)}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); if(e.dataTransfer.files) handleFiles(e.dataTransfer.files); }}
        onClick={() => !isProcessing && document.getElementById(`fileInput-${title}`)?.click()}
      >
        <input 
          id={`fileInput-${title}`}
          type="file" 
          multiple
          className="hidden" 
          disabled={isProcessing}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        
        {/* 上传成功的小气泡提示 */}
        {showSuccess && (
          <div className="absolute -top-4 bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg animate-bounce z-10">
            ✓ 上传成功
          </div>
        )}

        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${files.length > 0 ? 'bg-emerald-100 text-emerald-600' : `${theme.iconBg} ${theme.text}`}`}>
          {files.length > 0 ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          )}
        </div>

        <div className="text-center">
          <span className="block text-sm font-black text-slate-800 tracking-tight">{title}</span>
          <span className={`text-[10px] font-bold uppercase tracking-tighter mt-1 italic ${files.length > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
            {files.length > 0 ? `已成功加载 ${files.length} 个文件` : '支持多个 PDF、PNG、JPG'}
          </span>
        </div>

        <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${files.length > 0 ? 'bg-emerald-500' : 'bg-slate-200'} animate-pulse`}></div>
      </div>

      {/* 已上传文件微缩列表 */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-2xl border border-emerald-100 shadow-sm group hover:border-emerald-300 transition-colors">
              <div className={`w-5 h-5 rounded flex items-center justify-center text-[7px] font-black text-white ${f.mime.includes('pdf') ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                {f.mime.includes('pdf') ? 'PDF' : 'IMG'}
              </div>
              <span className="text-[10px] font-bold text-slate-600 truncate max-w-[120px]">{f.name}</span>
              <button onClick={(e) => removeFile(i, e)} className="p-1 bg-slate-50 rounded-full hover:bg-rose-50 hover:text-rose-500 transition-colors">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6" /></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploader;
