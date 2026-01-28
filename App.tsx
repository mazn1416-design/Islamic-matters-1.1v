
import React, { useState, useEffect } from 'react';
import { GameStatus, Question, GameState, Difficulty } from './types';
import { fetchIslamicQuestions } from './services/geminiService';
import { playSound } from './services/audioService';
import MosqueVisualizer from './components/MosqueVisualizer';
import QuizCard from './components/QuizCard';
import Confetti from './components/Confetti';
import { motion, AnimatePresence } from 'framer-motion';

const THEMES = [
  { 
    name: 'أخضر', 
    grad: 'from-emerald-800 via-emerald-700 to-teal-900', 
    primary: 'bg-emerald-600', 
    accent: 'border-emerald-400', 
    btn: 'bg-gradient-to-r from-emerald-600 to-teal-700'
  },
  { 
    name: 'أزرق', 
    grad: 'from-blue-800 via-indigo-800 to-indigo-950', 
    primary: 'bg-blue-600', 
    accent: 'border-blue-400', 
    btn: 'bg-gradient-to-r from-blue-600 to-indigo-700'
  },
  { 
    name: 'ملكي', 
    grad: 'from-purple-900 via-fuchsia-900 to-slate-950', 
    primary: 'bg-purple-700', 
    accent: 'border-purple-400', 
    btn: 'bg-gradient-to-r from-purple-600 to-fuchsia-800'
  },
  { 
    name: 'رملي', 
    grad: 'from-amber-700 via-orange-800 to-yellow-950', 
    primary: 'bg-amber-600', 
    accent: 'border-amber-400', 
    btn: 'bg-gradient-to-r from-amber-600 to-orange-700'
  },
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    userName: '',
    score: 0,
    progress: 0,
    currentQuestionIndex: 0,
    questions: [],
    status: GameStatus.LOGIN,
    loading: false,
    message: '',
    timeLeft: 0,
    settings: { difficulty: Difficulty.MEDIUM, questionCount: 10, themeColor: 'أخضر' }
  });

  const [tempName, setTempName] = useState('');
  const currentTheme = THEMES.find(t => t.name === gameState.settings.themeColor) || THEMES[0];

  useEffect(() => {
    let interval: number;
    if (gameState.status === GameStatus.PLAYING && !gameState.loading && gameState.timeLeft > 0) {
      interval = window.setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            clearInterval(interval);
            playSound('lose');
            return { ...prev, timeLeft: 0, status: GameStatus.LOST, message: 'انتهى وقت البناء!' };
          }
          if (prev.timeLeft <= 10) playSound('tick');
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.status, gameState.loading, gameState.timeLeft]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      setGameState(prev => ({ ...prev, userName: tempName, status: GameStatus.START }));
      playSound('transition');
    }
  };

  const updateSetting = (key: string, value: any) => {
    setGameState(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
    playSound('click');
  };

  const startGame = async () => {
    setGameState(prev => ({ ...prev, loading: true, message: 'يتم الآن تحضير صرح العلم...' }));
    const questions = await fetchIslamicQuestions(gameState.settings.questionCount, gameState.settings.difficulty);
    const timePerQ = gameState.settings.difficulty === Difficulty.EASY ? 35 : gameState.settings.difficulty === Difficulty.MEDIUM ? 25 : 20;
    
    setGameState(prev => ({
      ...prev,
      questions,
      loading: false,
      status: GameStatus.PLAYING,
      score: 0,
      progress: 0,
      currentQuestionIndex: 0,
      timeLeft: questions.length * timePerQ
    }));
    playSound('transition');
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      playSound('correct');
      setTimeout(() => playSound('build'), 300);
    } else {
      playSound('wrong');
    }

    setGameState(prev => {
      const inc = 100 / prev.settings.questionCount;
      const nextProgress = Math.min(100, Math.max(0, prev.progress + (isCorrect ? inc : -inc * 0.4)));
      const nextIndex = prev.currentQuestionIndex + 1;
      let newStatus = prev.status;

      if (nextIndex >= prev.questions.length || nextProgress >= 100) {
        newStatus = nextProgress >= 70 ? GameStatus.WON : GameStatus.LOST;
        playSound(newStatus === GameStatus.WON ? 'win' : 'lose');
      }

      return { ...prev, progress: nextProgress, score: isCorrect ? prev.score + 15 : prev.score, currentQuestionIndex: nextIndex, status: newStatus };
    });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentTheme.grad} transition-all duration-1000 relative overflow-hidden flex flex-col items-center p-3 sm:p-8 font-tajawal`} dir="rtl">
      
      {/* Decorative Overlay */}
      <div className="absolute inset-0 islamic-pattern pointer-events-none opacity-20"></div>
      
      {gameState.status === GameStatus.WON && <Confetti />}

      <header className="relative z-20 w-full max-w-2xl flex flex-col items-center mb-6 sm:mb-10 pt-4">
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center">
            <div className="bg-white/10 p-4 sm:p-5 rounded-full border-2 border-amber-400/50 mb-3 sm:mb-4 gold-glow backdrop-blur-sm">
              <span className="text-5xl sm:text-6xl drop-shadow-lg">🕌</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black text-white font-amiri drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)] tracking-widest text-center">صرح الإيمان</h1>
            <div className="h-1 w-32 sm:w-48 bg-gradient-to-r from-transparent via-amber-400 to-transparent mt-2 sm:mt-4"></div>
        </motion.div>
      </header>

      <main className="relative z-20 w-full max-w-xl flex-grow flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          
          {gameState.status === GameStatus.LOGIN && (
            <motion.div key="login" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.1, opacity: 0 }} className="glass-card w-full p-8 sm:p-12 rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] border-2 border-white/30 text-center space-y-8 sm:space-y-10 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 sm:w-48 sm:h-48 bg-amber-500/20 rounded-full blur-3xl"></div>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 drop-shadow-sm leading-tight">سجل اسمك في<br/><span className="text-amber-600">لوحة البُناة</span></h2>
              <form onSubmit={handleLogin} className="space-y-6 sm:space-y-8">
                <div className="relative group">
                  <input 
                    type="text" 
                    value={tempName} 
                    onChange={e => setTempName(e.target.value)} 
                    placeholder="اكتب اسمك هنا..." 
                    className="w-full p-5 sm:p-7 rounded-[1.5rem] sm:rounded-[2rem] bg-white border-4 border-slate-100 focus:border-amber-500 outline-none text-center font-black text-black text-2xl sm:text-3xl shadow-xl transition-all placeholder:text-slate-300" 
                  />
                  <div className="absolute inset-x-8 -bottom-1 h-2 bg-amber-500 rounded-full scale-x-0 transition-transform duration-500 group-focus-within:scale-x-100"></div>
                </div>
                <button className={`${currentTheme.btn} text-white w-full py-5 sm:py-7 rounded-[1.5rem] sm:rounded-[2rem] font-black text-2xl sm:text-3xl shadow-2xl hover:scale-[1.02] active:scale-95 transition-all border-b-4 sm:border-b-8 border-black/20 gold-glow`}>
                  دخول لبناء مسجد
                </button>
              </form>
            </motion.div>
          )}

          {gameState.status === GameStatus.START && (
            <motion.div key="setup" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-full space-y-4 sm:y-8">
              <div className="glass-card p-6 sm:p-12 rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] space-y-8 sm:space-y-12 border-2 border-white/30">
                <div className="space-y-4 sm:space-y-6">
                  <p className="font-black text-slate-800 text-xl sm:text-2xl flex items-center justify-center gap-3">
                    <span className="text-amber-500 text-xl sm:text-3xl">✦</span> طابع الواجهة <span className="text-amber-500 text-xl sm:text-3xl">✦</span>
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {THEMES.map(t => (
                      <button 
                        key={t.name} onClick={() => updateSetting('themeColor', t.name)}
                        className={`group relative h-16 sm:h-24 rounded-2xl sm:rounded-3xl border-2 sm:border-4 transition-all overflow-hidden bg-gradient-to-br ${t.grad} ${gameState.settings.themeColor === t.name ? 'scale-105 ring-4 ring-amber-400 border-white shadow-xl z-10' : 'border-white/50 opacity-60 hover:opacity-100'}`}
                      >
                        <span className="absolute inset-0 islamic-pattern opacity-20"></span>
                        <span className="relative text-xs sm:text-sm text-white font-black drop-shadow-md">{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <p className="font-black text-slate-800 text-xl sm:text-2xl text-center">درجة التحدي المعرفي</p>
                  <div className="flex p-2 bg-slate-900/10 rounded-[1.5rem] sm:rounded-[2.5rem] gap-2 backdrop-blur-sm">
                    {[Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].map(d => (
                      <button 
                        key={d} onClick={() => updateSetting('difficulty', d)} 
                        className={`flex-1 py-4 sm:py-5 rounded-[1.2rem] sm:rounded-[1.8rem] font-black text-base sm:text-lg transition-all ${gameState.settings.difficulty === d ? 'bg-white text-slate-900 shadow-lg ring-2 sm:ring-4 ring-amber-400' : 'text-slate-600 hover:bg-white/40'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={startGame} className={`${currentTheme.btn} w-full py-6 sm:py-8 rounded-[1.5rem] sm:rounded-[2.5rem] font-black text-2xl sm:text-4xl text-white shadow-2xl hover:brightness-110 active:scale-95 transition-all gold-glow border-b-4 sm:border-b-8 border-black/30`}>
                  باسم الله نبدأ 🏺
                </button>
              </div>
            </motion.div>
          )}

          {gameState.status === GameStatus.PLAYING && !gameState.loading && (
            <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full space-y-4 sm:space-y-8">
               <div className="flex justify-between items-stretch gap-3 sm:gap-6">
                  <div className="glass-card flex-1 py-3 sm:py-5 px-4 sm:px-8 rounded-2xl sm:rounded-3xl text-center border-b-4 sm:border-b-8 border-red-500 shadow-lg">
                    <p className="text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-widest mb-1">المهلة</p>
                    <p className={`text-2xl sm:text-4xl font-black ${gameState.timeLeft <= 10 ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
                      {gameState.timeLeft}ث
                    </p>
                  </div>
                  <div className="glass-card flex-1 py-3 sm:py-5 px-4 sm:px-8 rounded-2xl sm:rounded-3xl text-center border-b-4 sm:border-b-8 border-amber-500 shadow-lg">
                    <p className="text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-widest mb-1">الحسنات</p>
                    <p className="text-2xl sm:text-4xl font-black text-slate-900">{gameState.score}</p>
                  </div>
               </div>
               
               <div className="glass-card h-48 sm:h-72 relative rounded-[2rem] sm:rounded-[4rem] p-4 sm:p-8 shadow-2xl border-2 sm:border-4 border-white overflow-hidden bg-white/90">
                 <div className="absolute inset-0 islamic-pattern opacity-5 pointer-events-none"></div>
                 <MosqueVisualizer progress={gameState.progress} />
               </div>

               <QuizCard 
                 question={gameState.questions[gameState.currentQuestionIndex]} 
                 onAnswer={handleAnswer} 
                 disabled={false} 
               />
            </motion.div>
          )}

          {(gameState.status === GameStatus.WON || gameState.status === GameStatus.LOST) && (
            <motion.div key="result" initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} className="glass-card w-full p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[4rem] shadow-2xl text-center space-y-8 sm:space-y-10 relative border-2 sm:border-4 border-white">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-7xl sm:text-8xl drop-shadow-2xl float-animation">
                {gameState.status === GameStatus.WON ? '🏆' : '🕌'}
              </div>
              
              <h2 className="text-3xl sm:text-5xl font-black font-amiri text-slate-900 pt-10 sm:pt-14 leading-tight">
                {gameState.status === GameStatus.WON ? 'اكتمل البناء المبارك!' : 'تحتاج لمزيد من العلم!'}
              </h2>

              <div className="glass-card h-40 sm:h-64 relative rounded-[1.5rem] sm:rounded-[3rem] p-3 sm:p-4 shadow-inner border sm:border-2 border-slate-100 overflow-hidden bg-white/95">
                <MosqueVisualizer progress={gameState.progress} />
              </div>

              <div className="p-6 sm:p-10 bg-white/60 rounded-[2rem] sm:rounded-[3rem] space-y-6 sm:space-y-8 border sm:border-2 border-white shadow-inner">
                <p className="text-2xl sm:text-3xl font-black text-slate-700">البناء: {gameState.userName}</p>
                <div className="flex justify-around items-center">
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-5xl font-black text-emerald-600">{gameState.score}</p>
                    <p className="text-[10px] sm:text-[12px] font-black text-slate-400 uppercase tracking-widest">إجمالي النقاط</p>
                  </div>
                  <div className="w-0.5 h-12 sm:h-16 bg-slate-200 rounded-full"></div>
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-5xl font-black text-amber-500">{Math.round(gameState.progress)}%</p>
                    <p className="text-[10px] sm:text-[12px] font-black text-slate-400 uppercase tracking-widest">إنجاز المعمار</p>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setGameState(p => ({...p, status: GameStatus.START, progress: 0, message: ''}))} 
                className={`${currentTheme.btn} w-full py-5 sm:py-7 rounded-[1.5rem] sm:rounded-[2rem] font-black text-2xl sm:text-3xl text-white shadow-2xl hover:scale-105 transition-all border-b-4 sm:border-b-8 border-black/30`}
              >
                تحدي جديد 🔄
              </button>
            </motion.div>
          )}

          {gameState.loading && (
            <div className="flex flex-col items-center justify-center py-20 sm:py-32 space-y-8 sm:space-y-10">
              <div className="relative w-28 h-28 sm:w-36 sm:h-36">
                <div className="absolute inset-0 border-8 sm:border-[12px] border-white/20 rounded-full"></div>
                <div className={`absolute inset-0 border-8 sm:border-[12px] border-amber-400 border-t-transparent rounded-full animate-spin shadow-2xl`}></div>
                <div className="absolute inset-6 sm:inset-8 bg-white/10 rounded-full animate-pulse flex items-center justify-center backdrop-blur-sm border border-white/20">
                   <span className="text-5xl sm:text-6xl drop-shadow-lg">🕌</span>
                </div>
              </div>
              <p className="text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] animate-pulse tracking-wide text-center">{gameState.message}</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-auto py-8 sm:py-12 text-center relative z-20 w-full px-4">
        <div className="max-w-xs mx-auto bg-black/40 backdrop-blur-2xl px-6 sm:px-10 py-5 sm:py-6 rounded-[2.5rem] border-2 border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.4)]">
          <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-sm mb-1">المطور</p>
          <p className="text-amber-400 text-xl sm:text-2xl font-black tracking-wide font-amiri">ياسر مفرح العنزي</p>
          <div className="h-px w-full bg-white/10 my-3"></div>
          <p className="text-white/30 text-[9px] font-bold tracking-widest">الحقوق الملكية © {new Date().getFullYear()} جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
