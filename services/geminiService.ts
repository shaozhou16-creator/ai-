
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const USAGE_KEY = 'INTELMIND_API_USAGE';

export const trackUsage = (tokens: number = 1) => {
  const current = parseInt(localStorage.getItem(USAGE_KEY) || '0');
  localStorage.setItem(USAGE_KEY, (current + tokens).toString());
};

const QUESTION_EXTRACTION_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      text: { type: Type.STRING, description: "题干。数学公式必须用 $...$ 或 $$...$$ 包裹。" },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            text: { type: Type.STRING, description: "选项内容，数学公式必须使用 LaTeX" }
          },
          required: ["label", "text"]
        }
      },
      correctAnswer: { type: Type.STRING },
      manualExplanation: { type: Type.STRING, description: "必须从提供的解析PDF中提取该题的解析。如果没有提供解析PDF，则根据题目生成详细的LaTeX步骤。" },
    },
    required: ["text", "options", "correctAnswer", "manualExplanation"]
  }
};

export const extractQuestions = async (qFiles: any[], sFiles: any[], subject: string): Promise<Question[]> => {
  // 响应用户要求，强制使用快速模型 gemini-3-flash-preview
  const model = 'gemini-3-flash-preview';

  const systemPrompt = `你是一位高效的 AI 助教。
    【核心任务】：
    1. 你将收到题目 PDF (qFiles) 和解析 PDF (sFiles)。
    2. 请将 sFiles 中的解析内容与 qFiles 中的题目精准匹配。
    3. 提取出的 manualExplanation 必须包含解析 PDF 中的原始推导逻辑。
    4. 所有的数学公式（希腊字母、分式、根号等）必须严格使用 LaTeX 格式。
    5. 即使解析 PDF 较长，也请提取出核心步骤。
    
    当前科目：${subject}。`;

  const contents: any[] = [{ text: systemPrompt }];
  qFiles.forEach(f => contents.push({ inlineData: { data: f.data, mimeType: f.mime } }));
  sFiles.forEach(f => contents.push({ inlineData: { data: f.data, mimeType: f.mime } }));

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts: contents },
    config: {
      responseMimeType: "application/json",
      responseSchema: QUESTION_EXTRACTION_SCHEMA,
      temperature: 0.1,
    },
  });

  trackUsage(10); 

  try {
    const rawJson = response.text || "[]";
    return JSON.parse(rawJson).map((q: any, i: number) => ({
      ...q,
      id: `q-${subject}-${i}-${Date.now()}`
    }));
  } catch (e) {
    throw new Error("AI 识别失败，请检查文件清晰度。");
  }
};

export const getDeepAIExplanation = async (question: Question, userAns: string, isDeep: boolean): Promise<string> => {
  // 同样使用 Flash 模型以节省额度
  const model = 'gemini-3-flash-preview';
  const prompt = `题目：${question.text}
    正确答案：${question.correctAnswer}
    用户选择：${userAns}
    请分步骤深度解析。数学符号必须严格使用 LaTeX。`;
    
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
  });
  
  trackUsage(2);
  return response.text || "暂无解析";
};

export const convertPDFToText = async (file: any): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ inlineData: { data: file.data, mimeType: file.mime } }, { text: "提取文本。" }] }
  });
  trackUsage(5);
  return response.text || "";
};
