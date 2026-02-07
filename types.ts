
export interface Question {
  id: string;
  text: string; // 默认题干
  text_en?: string; // 英语专用：英文题干
  text_zh?: string; // 英语专用：中文题干
  options: {
    label: string;
    text: string;
    text_en?: string; // 英语专用：英文选项
    text_zh?: string; // 英语专用：中文选项
  }[];
  correctAnswer: string;
  manualExplanation?: string;
  category?: string;
  difficulty?: '简单' | '中等' | '困难';
}

export enum EnglishQuizMode {
  EN_TO_ZH = 'EN_TO_ZH', // 给英文，选中文
  ZH_TO_EN = 'ZH_TO_EN'  // 给中文，选英文
}

export interface QuizSession {
  questions: Question[];
  currentQuestionIndex: number;
  userAnswers: Record<string, string>;
  isFinished: boolean;
  score: number;
  subject: Subject | CS408Sub;
  englishMode?: EnglishQuizMode;
}

export enum Subject {
  MATH = 'MATH',
  ENGLISH = 'ENGLISH',
  CS_408 = 'CS_408', 
  OTHERS = 'OTHERS'
}

export enum CS408Sub {
  DS = '408_DS',
  CO = '408_CO',
  OS = '408_OS',
  CN = '408_CN'
}

export enum AppState {
  SUBJECT_SELECT = 'SUBJECT_SELECT', 
  HOME = 'HOME',           
  ENGLISH_MENU = 'ENGLISH_MENU', 
  CS408_MENU = 'CS408_MENU',
  PROCESSING = 'PROCESSING',
  QUIZ = 'QUIZ',
  RESULTS = 'RESULTS',
  TXT_CONVERTER = 'TXT_CONVERTER'
}

export type AIModelType = 'Gemini' | 'Deepseek' | 'Qwen' | 'Doubao';
