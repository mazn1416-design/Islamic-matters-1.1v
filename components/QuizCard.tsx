
import React, { useState, useMemo } from 'react';
import { Question } from '../types';
import { playSound } from '../services/audioService';
import { motion } from 'framer-motion';

interface QuizCardProps {
  question: Question;
  onAnswer: (isCorrect: boolean) => void;
  disabled: boolean;
}

const QuizCard: React.FC<QuizCardProps> = ({ question, onAnswer, disabled }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const shuffledData = useMemo(() => {
    const optionsWithMeta = question.options.map((opt, idx) => ({
      text: opt,
      isCorrect: idx === question.correctIndex
    }));
    return optionsWithMeta.sort(() => Math.random() - 0.5);
  }, [question.id]);

  const handleSelect = (idx: number) => {
    if (disabled || answered) return;
    
    playSound('click');
    setSelected(idx);
    setAnswered(true);
    
    const isCorrect = shuffledData[idx].isCorrect;
    
    setTimeout(() => {
      onAnswer(isCorrect);
      setSelected(null);
      setAnswered(false);
    }, 1800);
  };

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }} 
      animate={{ y: 0, opacity: 1 }}
      className="glass-card p-10 rounded-[2.5rem] shadow-2xl border-2 border-white/40 w-full max-w-xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <span className="text-6xl">✒️</span>
      </div>

      <div className="relative z-10">
        <h2 className="text-2xl font-black text-slate-800 mb-10 text-center leading-relaxed font-amiri min-h-[4rem]">
          {question.text}
        </h2>

        <div className="grid grid-cols-1 gap-5">
          {shuffledData.map((option, index) => {
            let style = "bg-white/50 border-slate-200 text-slate-700 hover:bg-white hover:shadow-lg";

            if (answered) {
              if (option.isCorrect) {
                style = "bg-emerald-500 border-emerald-600 text-white font-black scale-[1.02] shadow-emerald-200 shadow-xl z-10";
              } else if (index === selected) {
                style = "bg-red-500 border-red-600 text-white font-black opacity-90 shadow-red-200 shadow-xl";
              } else {
                style = "bg-slate-100 border-slate-200 text-slate-400 opacity-40";
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                disabled={disabled || answered}
                className={`group relative p-6 text-center border-2 rounded-2xl transition-all duration-500 flex items-center justify-center gap-4 overflow-hidden ${style} ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
              >
                {!answered && (
                   <div className="absolute left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-amber-500">✨</span>
                   </div>
                )}
                <span className="text-xl font-bold">{option.text}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className={`mt-8 p-5 rounded-2xl text-center font-black text-lg border-2 ${shuffledData[selected!].isCorrect ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}
          >
            {shuffledData[selected!].isCorrect ? '💎 إجابة سديدة، زادك الله علماً' : '⌛ تأمل في السؤال جيداً في المرة القادمة'}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default QuizCard;
