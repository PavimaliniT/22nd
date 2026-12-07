export type GiftKind = "letter" | "photo" | "music" | "audio" | "video" | "coupon" | "physical" | "experience" | "interactive";
export type GiftStatus = "ready" | "planned" | "idea";

export type Gift = {
  id: number;
  title: string;
  teaser: string;
  type: GiftKind;
  format: string;
  status: GiftStatus;
  description: string;
  content: string;
  options?: string[];
  image?: string;
  mediaUrl?: string;
};

export type Memory = {
  id: string;
  title: string;
  date?: string;
  timeframe: string;
  text: string;
  kind: string;
  illustration?: string;
  places?: string[];
  image?: string;
  caption?: string;
};

export type Letter = {
  id: string;
  title: string;
  hint: string;
  body: string;
  interaction: string;
  audioUrl?: string;
};

export type QuizQuestion = {
  prompt: string;
  options: string[];
  answer: number | null;
};

export type SomedayItem = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
};

export type MemoryClue = {
  clue: string;
  answer: string;
};

export type SurpriseChoice = {
  title: string;
  detail: string;
  status: string;
};

export type BirthdayContent = {
  recipientName: string;
  recipientNicknames: string[];
  birthday: string;
  displayAge: number;
  creatorName: string;
  creatorSignOff: string;
  tagline: string;
  memoriesIntro: string;
  lettersIntro: string;
  giftsIntro: string;
  gamesIntro: string;
  somedayIntro: string;
  gifts: Gift[];
  letters: Letter[];
  memories: Memory[];
  quizQuestions: QuizQuestion[];
  memoryClues: MemoryClue[];
  surpriseChoices: SurpriseChoice[];
  somedayCategories: string[];
  starterSomedayItems: SomedayItem[];
  surprisePicks: string[];
  finalClosingLine: string;
  finalLetter: string;
};
