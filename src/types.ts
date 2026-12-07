export type GiftKind = "letter" | "photo" | "music" | "audio" | "video" | "coupon" | "physical" | "experience" | "interactive";

export type Gift = {
  id: number;
  title: string;
  type: GiftKind;
  description: string;
  content: string;
  image?: string;
  mediaUrl?: string;
};

export type Memory = {
  id: string;
  title: string;
  date: string;
  text: string;
  kind: string;
  image?: string;
  caption?: string;
};

export type Letter = {
  id: string;
  title: string;
  hint: string;
  body: string;
};

export type QuizQuestion = {
  prompt: string;
  options: string[];
  answer: number;
};

export type SomedayItem = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
};

export type BirthdayContent = {
  gifts: Gift[];
  letters: Letter[];
  memories: Memory[];
  quizQuestions: QuizQuestion[];
  somedayCategories: string[];
  starterSomedayItems: SomedayItem[];
  surprisePicks: string[];
  finalClosingLine: string;
  finalLetter: string;
};
