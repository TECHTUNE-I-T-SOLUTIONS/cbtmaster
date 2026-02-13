import { create } from 'zustand'

interface Question {
  id: string;
  text: string;
  options: { id: string; text: string; displayLetter?: string }[];
  flagged?: boolean;
}

interface Exam {
  id: string;
  title: string;
  duration: number; // minutes
  questions: Question[];
}

interface ExamState {
  currentExam: Exam | null;
  answers: Record<string, string>;
  timeLeft: number; // seconds
  isStarted: boolean;
  currentQuestionIndex: number;
  
  startExam: (exam: Exam) => void;
  setAnswer: (questionId: string, answerId: string) => void;
  setTimeLeft: (time: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  toggleFlag: (questionId: string) => void;
  finishExam: () => void;
}

export const useExamStore = create<ExamState>((set) => ({
  currentExam: null,
  answers: {},
  timeLeft: 0,
  isStarted: false,
  currentQuestionIndex: 0,

  startExam: (exam) => set({ 
    currentExam: exam, 
    timeLeft: exam.duration * 60, 
    isStarted: true,
    answers: {},
    currentQuestionIndex: 0
  }),

  setAnswer: (questionId, answerId) => set((state) => ({
    answers: { ...state.answers, [questionId]: answerId }
  })),

  setTimeLeft: (time) => set({ timeLeft: time }),

  nextQuestion: () => set((state) => ({
    currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, (state.currentExam?.questions.length || 1) - 1)
  })),

  prevQuestion: () => set((state) => ({
    currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0)
  })),

  goToQuestion: (index) => set({ currentQuestionIndex: index }),

  toggleFlag: (questionId) => set((state) => {
    if (!state.currentExam) return state;
    const questions = state.currentExam.questions.map(q => 
      q.id === questionId ? { ...q, flagged: !q.flagged } : q
    );
    return { currentExam: { ...state.currentExam, questions } };
  }),

  finishExam: () => set({ isStarted: false, currentExam: null, answers: {}, timeLeft: 0 })
}))
