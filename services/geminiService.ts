
import { GoogleGenAI, Type } from "@google/genai";
import { Question, Difficulty } from "../types";

const LOCAL_QUESTIONS: Question[] = [
  // سهل
  { id: 'e1', text: 'ما هو الركن الأول من أركان الإسلام؟', options: ['الصلاة', 'الشهادتان', 'الزكاة', 'الحج'], correctIndex: 1, explanation: 'الشهادتان هما مفتاح الدخول في الإسلام.' },
  { id: 'e2', text: 'كم عدد الصلوات المفروضة في اليوم؟', options: ['3', '4', '5', '6'], correctIndex: 2, explanation: 'فرض الله علينا خمس صلوات في اليوم والليلة.' },
  { id: 'e3', text: 'ما هو الكتاب الذي نزل على سيدنا محمد؟', options: ['التوراة', 'الإنجيل', 'القرآن الكريم', 'الزبور'], correctIndex: 2, explanation: 'القرآن الكريم هو معجزة النبي الخالدة.' },
  
  // متوسط
  { id: 'm1', text: 'من هو الصحابي الذي لقب بالفاروق؟', options: ['أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب'], correctIndex: 1, explanation: 'لقبه النبي بالفاروق لأنه فرق بين الحق والباطل.' },
  { id: 'm2', text: 'ما هي الغزوة التي جُرح فيها النبي وكُسرت رباعيته؟', options: ['بدر', 'أحد', 'الخندق', 'تبوك'], correctIndex: 1, explanation: 'في غزوة أحد أصيب النبي صلى الله عليه وسلم.' },
  { id: 'm3', text: 'كم عدد أجزاء القرآن الكريم؟', options: ['20', '30', '40', '60'], correctIndex: 1, explanation: 'يتكون القرآن من 30 جزءاً.' },
  
  // صعب
  { id: 'h1', text: 'من هو الصحابي الذي تستحي منه الملائكة؟', options: ['أبو بكر', 'عمر', 'عثمان بن عفان', 'خالد بن الوليد'], correctIndex: 2, explanation: 'عثمان بن عفان رضي الله عنه كان شديد الحياء.' },
  { id: 'h2', text: 'ما هي أطول آية في القرآن الكريم؟', options: ['آية الكرسي', 'آية الدين', 'آية المداينة', 'آية الربا'], correctIndex: 1, explanation: 'آية الدين في سورة البقرة هي الأطول.' },
  { id: 'h3', text: 'في أي سنة هجرية فرض الصيام؟', options: ['السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة'], correctIndex: 1, explanation: 'فرض الصيام في السنة الثانية للهجرة.' }
];

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchIslamicQuestions = async (count: number = 10, difficulty: Difficulty = Difficulty.MEDIUM): Promise<Question[]> => {
  if (process.env.API_KEY && process.env.API_KEY !== "undefined") {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate ${count} Islamic quiz questions for ${difficulty} difficulty level in Arabic. Ensure variety (Seerah, Fiqh, Quran). Output as JSON array.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["id", "text", "options", "correctIndex", "explanation"]
            }
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (e) {
      console.warn("AI failed, using local questions");
    }
  }
  
  const shuffled = [...LOCAL_QUESTIONS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
};
