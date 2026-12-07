import { isAuthenticatedSession } from "./session";
import type { BirthdayContent, Gift, Letter, Memory, QuizQuestion, SomedayItem } from "../src/types";

const gifts: Gift[] = [
  { id: 1, title: "A Letter For You", type: "letter", description: "Something from my heart.", content: "Write your personal birthday letter here." },
  { id: 2, title: "Our Favourite Memory", type: "photo", description: "A moment worth remembering.", content: "Add a real photo and its story here. No photo is required; a note works too." },
  { id: 3, title: "A Playlist For You", type: "music", description: "Songs that remind me of you.", content: "Add a playlist link and a note about the songs here." },
  { id: 4, title: "22 Things I Love About You", type: "letter", description: "Twenty-two little reasons.", content: "Write your own list of 22 reasons here." },
  { id: 5, title: "A Funny Memory", type: "interactive", description: "A moment that still makes me laugh.", content: "Add a real inside joke or funny memory here." },
  { id: 6, title: "A Virtual Hug", type: "interactive", description: "A little hug, whenever you need one.", content: "A little virtual hug for whenever you need one. Customize this note." },
  { id: 7, title: "Favourite Snack", type: "physical", description: "A tasty little treat.", content: "Add a clue for a snack you have actually prepared, if applicable." },
  { id: 8, title: "Movie Date", type: "experience", description: "A movie night together.", content: "Suggest a movie night together. Add your own plan." },
  { id: 9, title: "A Voice Note", type: "audio", description: "Hear something from me.", content: "Add your own voice-note file or link here." },
  { id: 10, title: "A Handwritten Note", type: "physical", description: "A note made just for you.", content: "Add a clue for your handwritten note, if you have prepared one." },
  { id: 11, title: "A Video Message", type: "video", description: "A little birthday video.", content: "Add your own video file or a protected video link here." },
  { id: 12, title: "Favourite Food", type: "experience", description: "Something delicious together.", content: "Add a food or date idea of your choice." },
  { id: 13, title: "Mystery Gift", type: "physical", description: "A surprise waiting to be discovered.", content: "Add a clue only if you have prepared a physical gift." },
  { id: 14, title: "Date Coupon", type: "coupon", description: "Redeem for a date with me.", content: "Add the details of a date coupon you want to offer." },
  { id: 15, title: "Photo Collage", type: "photo", description: "Little moments in one place.", content: "Add your own photo collage or replace this with a written memory." },
  { id: 16, title: "A Note of Appreciation", type: "letter", description: "Things I appreciate about you.", content: "Write what you appreciate in your own words." },
  { id: 17, title: "A Small Accessory", type: "physical", description: "A little something to keep.", content: "Add a clue only if you have prepared a physical gift." },
  { id: 18, title: "A Game Challenge", type: "interactive", description: "Your birthday challenge.", content: "Add a playful challenge of your choice." },
  { id: 19, title: "A Future Trip", type: "experience", description: "A place for our someday list.", content: "Add a destination or leave this as an idea to decide together." },
  { id: 20, title: "A Custom Digital Card", type: "photo", description: "A card made just for you.", content: "Add your own digital card or message here." },
  { id: 21, title: "A Surprise Outing", type: "experience", description: "An adventure waiting for us.", content: "Add an outing idea. No reservation or purchase is implied." },
  { id: 22, title: "The Biggest Surprise", type: "physical", description: "One last birthday surprise.", content: "Add your own final clue here, if you have a surprise planned." }
];

const letters: Letter[] = [
  { id: "sad", title: "Open when you're sad", hint: "A little comfort for a harder day.", body: "Write a personal comforting note here." },
  { id: "miss", title: "Open when you miss me", hint: "A little reminder that you're loved.", body: "Write your own note for when you miss each other." },
  { id: "doubt", title: "Open when you doubt yourself", hint: "A reminder of how capable you are.", body: "Add words of encouragement in your own voice." },
  { id: "laugh", title: "Open when you need a laugh", hint: "A tiny lift for your mood.", body: "Add a joke or a real shared funny moment." },
  { id: "stress", title: "Open when you're stressed", hint: "Take a breath. You don't have to do it all at once.", body: "Write a supportive message here." },
  { id: "birthday", title: "Open on your birthday", hint: "Your birthday note, saved just for today.", body: "Write your birthday letter here." }
];

const memories: Memory[] = [
  { id: "beginning", title: "The Beginning", date: "Add a date, if you want", text: "Add your story of how you met. This space is intentionally left for your own memory.", kind: "milestone" },
  { id: "little-things", title: "The Little Things", date: "Everyday moments", text: "Add a real habit, funny moment or small detail that means something to you.", kind: "text" },
  { id: "favourite-day", title: "My Favourite Day", date: "A day to remember", text: "Write about a day you shared. Replace this with your own story.", kind: "milestone" },
  { id: "more-to-come", title: "More to Come", date: "The next chapter", text: "Here's to the memories still waiting to happen.", kind: "text" }
];

const quizQuestions: QuizQuestion[] = [
  { prompt: "Which little detail should go in this question?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "What is one thing you both enjoy?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "Which memory belongs in this quiz?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "What would make a lovely day together?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "Which song should remind you of this birthday?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "What is a favourite shared treat?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "Where would you like to go together someday?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 },
  { prompt: "What should the last question be?", options: ["Add your answer", "Add another answer", "Add another answer"], answer: 0 }
];

const somedayCategories = [
  "Places to explore",
  "Foods to try",
  "Things to buy",
  "Experiences to share",
  "Career and business dreams",
  "Little everyday moments"
];

const starterSomedayItems: SomedayItem[] = [
  { id: "place", title: "Add a place to explore", category: "Places to explore", completed: false },
  { id: "food", title: "Add a food to try together", category: "Foods to try", completed: false },
  { id: "experience", title: "Add an experience to share", category: "Experiences to share", completed: false },
  { id: "moment", title: "Add a little everyday moment", category: "Little everyday moments", completed: false }
];

const content: BirthdayContent = {
  gifts,
  letters,
  memories,
  quizQuestions,
  somedayCategories,
  starterSomedayItems,
  surprisePicks: ["A little note", "A tiny adventure", "A mystery moment"],
  finalClosingLine: "To many more birthdays, memories and adventures together.",
  finalLetter: "Add your own final birthday letter here."
};

export function handleContentRequest(cookieHeader: string | undefined) {
  return isAuthenticatedSession(cookieHeader)
    ? { status: 200, body: content }
    : { status: 401, body: { error: "Please unlock your little world first." } };
}
