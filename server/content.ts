import { isAuthenticatedSession } from "./session";
import type { BirthdayContent, Gift, Letter, Memory, QuizQuestion, SomedayItem } from "../src/types";

const gifts: Gift[] = [
  { id: 1, title: "A Birthday Letter", teaser: "Konjam serious-ah pesalaama?", type: "letter", format: "animated-letter", status: "ready", description: "A note written for your birthday.", content: "Chello,\n\nHappy 22nd birthday da! Un life-la nee aasai padradhellam achieve pannanum. Nee work pannura effort-ku nalla results kidaikkanum. Nalla health-ah iru, happy-ah iru, unakku pidicha food ellam saapdu, pudhu places explore pannu, un dreams-ku confident-ah move pannu.\n\nNamma rendu perum innum neraya places poganum, neraya food try pannanum, random memories create pannanum. Ellathulayum perfect-ah irukkanum-nu illa. Sandhoshama, comfortable-ah, namma maadhiriye irundha podhum.\n\nI love you. Idha naan daily solla maaten-nu unakku theriyum. So indha website-la sollitten. Screenshot eduthu vechuko. Birthday-ku idhuve periya surprise. 😂\n\nOnce again, happy birthday, Thanga Kutty.\n\n— Muttakose Mandaya" },
  { id: 2, title: "A Speaker", teaser: "Un music world-ku oru upgrade?", type: "music", format: "speaker-animation", status: "idea", description: "A speaker gift idea.", content: "Idhu oru idea dhaan — speaker vaangiyachu-nu sollala! Un music world-ku upgrade venuma-nu pesalaam." },
  { id: 3, title: "Your Hobby Fund", teaser: "Unakku pidicha hobby-ku support!", type: "interactive", format: "interactive-choice", status: "planned", description: "A plan to support a hobby you choose.", content: "Nee choose pannura hobby-ku contribute panna oru plan. Budget-um timing-um innum decide pannala; adha rendu perum pesi decide pannalaam.", options: ["Music", "Photography", "Cooking", "Something else"] },
  { id: 4, title: "Flowers for Chello", teaser: "Idhu vaadi pogadhu... digital version!", type: "photo", format: "animated-bouquet", status: "ready", description: "A blue-and-lilac digital bouquet.", content: "Real flowers kudukka mudiyala-na enna? Idho digital bouquet. Idha vaadi pogama paathuko! Ribbon unwrap panni flowers-a bloom panna vechuko." },
  { id: 5, title: "Cake Time", teaser: "Sweet-ah oru surprise!", type: "interactive", format: "mini-cake", status: "ready", description: "A 22-candle wish-making cake.", content: "Wish ready-ah? Full 22-candle cake experience-ku po. Mic optional; button or candles tap pannina podhum." },
  { id: 6, title: "A Food Date", teaser: "Nee choose pannu; naan saapdren!", type: "coupon", format: "scratch-coupon", status: "planned", description: "Choose a food date together.", content: "Unakku pidicha cuisine/food date nee choose pannu. Idhu invitation mattum; restaurant booking illa.", options: ["Biryani", "Dessert", "New place", "Nee choose pannu"] },
  { id: 7, title: "Movie Night", teaser: "Movie, snacks, and no complaints?", type: "experience", format: "interactive-invitation", status: "planned", description: "Pick the movie-night vibe.", content: "Movie night plan pannalaam. Genre-um snack-um nee choose pannu; date/booking innum decide pannala.", options: ["Comedy", "Action", "Romance", "Popcorn", "Ice cream"] },
  { id: 8, title: "Trampoline Challenge", teaser: "Konjam bounce pannalaama?", type: "interactive", format: "cartoon-game", status: "idea", description: "A bouncy outing idea.", content: "Trampoline park challenge! Venue-um date-um innum decide pannala — idea-va vechukko." },
  { id: 9, title: "A Voice Note", teaser: "Text-la solla mudiyadha oru vishayam...", type: "audio", format: "audio-player", status: "planned", description: "A slot for a creator-recorded voice note.", content: "Inga Muttakose record panna voice note add pannalaam. Ippo audio upload pannala; fake recording onnum illa." },
  { id: 10, title: "A Photo Memory", teaser: "Indha moment nyabagam irukka?", type: "photo", format: "polaroid-flip", status: "planned", description: "A real photo or illustrated memory card.", content: "Real photo later add pannalaam. Ippo namma ₹50 biryani memory-ku oru cartoon illustration dhaan; couple photo-nu pretend pannala." },
  { id: 11, title: "A Little Video", teaser: "Play pannitu paaru!", type: "video", format: "video-player", status: "planned", description: "A slot for a short birthday video.", content: "Muttakose record panna video inga add pannalaam. Ippo video upload pannala; adhu varum varaikkum cartoon scene dhaan." },
  { id: 12, title: "Your Favourite Treat", teaser: "Sweet tooth alert!", type: "coupon", format: "scratch-card", status: "idea", description: "Choose a treat together.", content: "Treat nee choose pannu! Idhu fun idea; snack vaangiyachu-nu claim pannala.", options: ["Ice cream", "Chocolate", "Cake", "Un favourite"] },
  { id: 13, title: "Mystery Box", teaser: "Idhu enna-nu naanum solla maaten!", type: "physical", format: "mystery-reveal", status: "idea", description: "A mystery clue to edit later.", content: "Mystery clue inga creator edit panna placeholder. Physical gift irukku-nu idhu sollala!" },
  { id: 14, title: "A Hobby to Learn", teaser: "Pudhusaa edhaavadhu kathukalaama?", type: "interactive", format: "interactive-choice", status: "planned", description: "Choose a hobby or experience.", content: "Oru hobby together learn pannalaam, illa un hobby-ku support pannalaam. Nee choose pannu.", options: ["Photography", "Cooking", "Music", "Something else"] },
  { id: 15, title: "A Tiny Playlist", teaser: "Unakku oru soundtrack!", type: "music", format: "playlist", status: "planned", description: "A playlist link can be added here.", content: "Creator-oda licensed/authorized song links inga add pannalaam. Songs innum add pannala; copyrighted audio embed pannala." },
  { id: 16, title: "A Digital Hug", teaser: "Long-distance hug incoming!", type: "interactive", format: "animated-character", status: "ready", description: "A cartoon hug, no actual delivery tracking.", content: "Inga oru cartoon hug. Phone support pannina optional vibration varalaam; personal footage illa." },
  { id: 17, title: "A Date Coupon", teaser: "One date. Nee decide pannu.", type: "coupon", format: "coupon", status: "planned", description: "Choose an outing together.", content: "Outing-a rendu perum choose pannalaam. Idhu coupon-style invitation dhaan; date or booking confirm pannala.", options: ["Beach walk", "Food date", "Movie", "Your idea"] },
  { id: 18, title: "A Tiny Adventure", teaser: "Map open pannalama?", type: "experience", format: "map-clue", status: "idea", description: "A clue for a future outing.", content: "Indha map clue oru future outing idea-ku. Existing trip booking illa." },
  { id: 19, title: "A Surprise Choice", teaser: "Three options. One is yours!", type: "interactive", format: "three-choice-reveal", status: "planned", description: "Choose a future plan to discuss.", content: "Goa trip 1.5 years apram — future plan; booking/date confirm aagala. Illa unakku romba aasai irukkura oru thing, illa together learn panna oru hobby/experience. Moonume pesi decide pannalaam.", options: ["Goa Trip — future plan", "Something you wish for", "A hobby or experience"] },
  { id: 20, title: "Carnival Day", teaser: "Rides, games, and full fun!", type: "experience", format: "animated-scene", status: "idea", description: "A carnival date idea.", content: "Carnival date idea! Ferris wheel scene dhaan; venue/date decide pannala." },
  { id: 21, title: "A Matching Thing", teaser: "Couple matching alert!", type: "interactive", format: "interactive-vote", status: "idea", description: "Vote for bracelets or outfits.", content: "Matching bracelets-a, matching outfits-a? Nee vote pannu. Rendum innum vaangala.", options: ["Matching bracelets", "Matching outfits"] },
  { id: 22, title: "The Biggest Surprise", teaser: "Last box. Konjam build-up irukkattum!", type: "experience", format: "cinematic-final-reveal", status: "planned", description: "A final note and future-experience promise.", content: "Exact surprise-a creator edit panna vendum. Idhu future experience promise; physical gift vaangiyachu-nu illa." }
];

const letters: Letter[] = [
  { id: "sad", title: "Open when you're sad", hint: "Konjam comfort; over-scene illa.", body: "Chello, enna aachu-nu ellame udane sollanum-nu avasiyam illa. Aana nee thaniya illa. Enna situation irundhaalum, naan un kooda irukken. Pesanum-na pesu, silent-ah irukkanum-na adhuvum okay. Unakku naan irukken, seriyaa?", interaction: "Envelope open aana udane oru chinna cartoon hug." },
  { id: "miss", title: "Open when you miss me", hint: "Build-up vendaam; call pannu!", body: "Aiyoo, miss panriya? Azhaadha da! Enna panna? Just call me. Video call pannu, face kaattu. Naan busy-ah irundhaalum mudinja udane call panren. Ivlo build-up venam, phone pannu!", interaction: "Cartoon phone-a tap pannina call-style animation; nijama call pannaadhu." },
  { id: "doubt", title: "Open when you doubt yourself", hint: "Un effort enakku theriyum.", body: "Nee already unnai sutthi irukkavanga vida better-ah irukka-nu compare panna thevaiye illa. Un effort, un consistency, nee edukkura responsibility — idhellam enakku romba impressing. Sometimes unakku un value theriyama pogalaam. Aana naan paakren. Keep going, Chello. Un efforts always amaze me.", interaction: "Read pannumbodhu progress star fill aagum." },
  { id: "laugh", title: "Open when you need a laugh", hint: "Free comedy content. Daily.", body: "En photo paaru da! Naan oru funny girl-nu unakke theriyum. Sirikkaama irundha, adhu un problem. Screenshot eduthu vechuko; unakku daily comedy content free-ah kidaikkudhu.", interaction: "Personal photo illa; silly cartoon portrait placeholder-um face animation-um." },
  { id: "stress", title: "Open when you're stressed", hint: "Konjam breathe pannu; one thing at a time.", body: "Unakku biggest stress naan dhaan-nu enakku theriyum. So adha compare panna matha stress ellam onnum illa pola! 😂 Seri, jokes apart — konjam breathe pannu, water kudichu, one thing at a time handle pannu. Ellame ore naal-la solve panna vendiyadhu illa. Naan un side-la dhaan.", interaction: "Bubble-a tap panni moonu slow breaths follow pannalaam." },
  { id: "birthday", title: "Open on your birthday", hint: "Serious note. Aana konjam dhaan.", body: "Happiest birthday, Chello! LOVE YOU. Aana perusa surprises expect pannadha... unakku theriyum la, ennaala edhuvum hide panna mudiyadhu! 😂 Nee happy-ah irukkanum, unakku pidicha things achieve pannanum, nalla saapdanum, nalla thoonganum. 22 looks good on you, Thanga Kutty. — Muttakose Mandaya", interaction: "Birthday envelope stars-oda open aagi chinna cake kaattum." }
];

const memories: Memory[] = [
  { id: "food-adventures", title: "Food-ku oru thani love", timeframe: "Various moments", text: "Namma rendu perum nalla food saapda chance kidaicha vida maatom. Pudhu pudhu food try pannradhu, kadai thedi poradhu, saapta apram review kudukradhu — idhellam namma favourite adventures.", caption: "Namma relationship-ku food review department separate-ah venum.", kind: "illustration", illustration: "snacks" },
  { id: "his-cooking", title: "Nee samaikkura food", timeframe: "Various moments", text: "Nee enakkaga samaichu kudukkura food enakku romba pidikkum. Taste mattum illa, enakkaga effort podra andha little thing dhaan special.", caption: "Chef Chello-ku five stars. Sometimes extra portion too!", kind: "illustration", illustration: "cooking" },
  { id: "delhi", title: "Delhi journey", timeframe: "Our Delhi trip", text: "Namma Delhi journey — travel, places, food, and all the little moments in between. Indha trip namma memories list-la kandippa special.", caption: "Delhi chapter: unlocked.", kind: "travel-card", illustration: "travel" },
  { id: "snowfantasy", title: "Snowfantasy", timeframe: "A day at Snowfantasy", text: "Snowfantasy-la spend panna time. Cold place, warm memories!", caption: "Namma rendu perum freeze aanaalum memory mattum warm.", kind: "illustration", illustration: "snow" },
  { id: "prozone", title: "Prozone Mall", timeframe: "One of our outings", text: "Prozone Mall-la suthinadhu, paathadhu, pesinadhu — simple outing-a irundhaalum namakku oru memory.", caption: "Mall walk + namma usual conversations.", kind: "place-card", illustration: "shopping" },
  { id: "karumbu-juice", title: "Karumbu juice shop", timeframe: "One of our food stops", text: "Karumbu juice shop stop! Namma food-and-drink adventures-la indha chinna stop-um irukku.", caption: "Simple stop. Sweet memory.", kind: "illustration", illustration: "juice" },
  { id: "50-biryani", title: "₹50 biryani", timeframe: "That biryani moment", text: "₹50 biryani — price chinna matter, aana adha suthi irukkura memory perusu!", caption: "Budget biryani, premium memory.", kind: "food-card", illustration: "biryani" },
  { id: "his-house", title: "Un veetukku vandha naal", timeframe: "A visit to your home", text: "Naan un veetukku vandha time-um namma story-la oru special little chapter.", caption: "A familiar place became a memory.", kind: "text" },
  { id: "other-trips", title: "Namma travel map", timeframe: "Different trips and visits", text: "Pondy, Chennai, Suratkal, Coimbatore — indha places ellam namma journey map-la irukku. Ovvoru place-kum oru chinna story irukkum.", caption: "Places change aagum; namma travel stories continue aagum.", kind: "interactive-map-card", illustration: "travel", places: ["Pondicherry", "Chennai", "Suratkal", "Coimbatore"] }
];

const quizQuestions: QuizQuestion[] = [
  { prompt: "Enakku edhu romba special-ah feel aagum?", options: ["Quality time", "Words of affirmation", "Acts of service", "Thoughtful gifts", "Physical affection"], answer: null },
  { prompt: "Namma time spend panna enakku romba pidikkura activity?", options: ["Nalla food saapdradhu", "Movie paakradhu", "Travel poradhu", "Summa pesitu irukradhu"], answer: null },
  { prompt: "Enna happy panna easiest way?", options: ["Enakku pidicha food", "Time spend pannradhu", "Small thoughtful gesture", "Enna sirikka vaikkaradhu"], answer: null }
];

const somedayCategories = ["Dates & Little Moments", "Travel & Adventures", "Matching & Making Things", "Just Us"];
const starterSomedayItems: SomedayItem[] = [
  ...["Dinner dates", "Beach dates", "Ice cream dates", "Movie dates", "Carnival visits", "Museum visits", "Sleepovers", "Digital detox day", "Slow-life day", "Rain dancing"].map((title, index) => ({ id: `dates-${index}`, title, category: somedayCategories[0], completed: false })),
  ...["Explore East India", "Visit foreign countries", "Go on a Goa trip after 1.5 years", "Try trampoline parks", "Go swimming", "Visit different places together"].map((title, index) => ({ id: `travel-${index}`, title, category: somedayCategories[1], completed: false })),
  ...["Matching bracelets", "Matching outfits", "Face painting", "Rock painting", "Take lots of pictures and videos", "Make a scrapbook of our trips"].map((title, index) => ({ id: `making-${index}`, title, category: somedayCategories[2], completed: false })),
  ...["Plan our dreams together", "I'll cook for you", "Makeout dates in different places where appropriate and private", "Take spontaneous drives/walks", "Try new food places", "Have long conversations with phones away"].map((title, index) => ({ id: `just-us-${index}`, title, category: somedayCategories[3], completed: false }))
];

const content: BirthdayContent = {
  recipientName: "Raj Kishore",
  recipientNicknames: ["Chello", "Thanga Kutty"],
  birthday: "08.12.2004",
  displayAge: 22,
  creatorName: "Muttakose Mandaya",
  creatorSignOff: "— Muttakose Mandaya",
  tagline: "22 Gifts. 22 Years. Oru Chellamaana Celebration.",
  memoriesIntro: "Namma memories-la neraya food, travel, random places irukku. Photos konjam dhaan irundhaalum stories neraya!",
  lettersIntro: "Naan daily romantic dialogue pesa maaten. Aana indha letters mattum safe-ah vachuko.",
  giftsIntro: "22 boxes irukku. Order edhuvum illa. Unakku pudichadha open pannu!",
  gamesIntro: "Birthday boy-ku small test. Pass aaganum-nu pressure illa... aana fail aana naan kalaaippen!",
  somedayIntro: "Idhellam oru naal pannuvom. Checklist-la tick panna mattum podhadhu; slowly one by one make it happen!",
  gifts,
  letters,
  memories,
  quizQuestions,
  memoryClues: [
    { clue: "₹50-ku kidaicha biryani!", answer: "₹50 biryani memory" },
    { clue: "Romba cold-ah irundha namma outing?", answer: "Snowfantasy" },
    { clue: "Sweet drink stop!", answer: "Karumbu juice shop" },
    { clue: "Namma travel list-la irukkura coastal place?", answer: "Pondicherry or Suratkal" }
  ],
  surpriseChoices: [
    { title: "Goa Trip", detail: "1.5 years apram oru Goa trip — future plan dhaan. Booking-um exact dates-um confirm aagala.", status: "Future plan" },
    { title: "Something You Really Wish For", detail: "Unakku romba naala venum-nu aasai irukkura oru thing. Nee sollanum!", status: "Pesalaam" },
    { title: "A Hobby or Experience", detail: "Pudhusaa oru hobby kathukalaam; movies, trampoline or another experience choose pannalaam.", status: "Pesalaam" }
  ],
  somedayCategories,
  starterSomedayItems,
  surprisePicks: ["A little note", "A tiny adventure", "A mystery moment"],
  finalClosingLine: "Seri, ivlo dhaan romance. Poi cake saapdu, Chello. Love you! — Muttakose Mandaya",
  finalLetter: "Chello,\n\nHappy 22nd birthday da! Un life-la nee aasai padradhellam achieve pannanum. Nee work pannura effort-ku nalla results kidaikkanum. Nalla health-ah iru, happy-ah iru, unakku pidicha food ellam saapdu, pudhu places explore pannu, un dreams-ku confident-ah move pannu.\n\nNamma rendu perum innum neraya places poganum, neraya food try pannanum, random memories create pannanum. Ellathulayum perfect-ah irukkanum-nu illa. Sandhoshama, comfortable-ah, namma maadhiriye irundha podhum.\n\nI love you. Idha naan daily solla maaten-nu unakku theriyum. So indha website-la sollitten. Screenshot eduthu vechuko. Birthday-ku idhuve periya surprise. 😂\n\nOnce again, happy birthday, Thanga Kutty.\n\n— Muttakose Mandaya"
};

export function handleContentRequest(cookieHeader: string | undefined) {
  return isAuthenticatedSession(cookieHeader)
    ? { status: 200, body: content }
    : { status: 401, body: { error: "Please unlock your little world first." } };
}
