
export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export enum Difficulty {
  EASY = 'سهل',
  MEDIUM = 'متوسط',
  HARD = 'صعب'
}

export enum GameStatus {
  LOGIN = 'LOGIN',
  START = 'START',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST'
}

export interface GameSettings {
  difficulty: Difficulty;
  questionCount: number;
  themeColor: string;
}

export interface UserProfile {
  name: string;
  highScore: number;
  maxProgress: number;
  gamesPlayed: number;
}

export interface GameState {
  userName: string;
  score: number;
  progress: number;
  currentQuestionIndex: number;
  questions: Question[];
  status: GameStatus;
  loading: boolean;
  message: string;
  settings: GameSettings;
  timeLeft: number;
  profile?: UserProfile;
}
