import type { IslandName } from "@/features/explorer/content";

/** Natively rendered interactive books — assets stay in /public/ebooks. */
export type EbookKey = "adam" | "omar" | "tala";

export type EbookPage = {
  slide: number;
  src: string;
  ratio: number;
  caption: string;
  pos?: number;
  q?: boolean;
};

export type EbookNarration = {
  src: string;
  dur: number;
  split: number;
};

export type EbookQuizImage = { src: string; pos: number };

export type EbookData = {
  key: EbookKey;
  island: IslandName;
  title: string;
  basePath: string;
  background: string;
  cover: string;
  back: string;
  profile: string;
  question: string;
  sub: string;
  /** Per-question overlay copy taken from the exported books. */
  questions?: Record<string, { title: string; sub: string }>;
  /** Per-question recorded audio; falls back to speech synthesis. */
  questionAudio?: Record<string, string>;
  sfx: { question: string; right: string; wrong: string; win: string };
  narration: Record<string, EbookNarration>;
  quizCorrect: Record<string, "left" | "right">;
  storyPages: EbookPage[];
  quizAnswer: Record<string, EbookQuizImage>;
  quizWrong: Record<string, EbookQuizImage>;
};

export const EBOOK_KEYS: Record<IslandName, EbookKey> = {
  ADHD: "adam",
  Autism: "omar",
  "Down syndrome": "tala",
};

export const EBOOKS = {
  "adam": {
    "key": "adam",
    "island": "ADHD",
    "title": "Adam's Beautiful Day",
    "basePath": "/ebooks/adam",
    "background": "/ebooks/adam/image/bg_room.jpg",
    "cover": "/ebooks/adam/image/cover_adam.jpg",
    "back": "/ebooks/adam/image/back.jpg",
    "profile": "/ebooks/adam/image/cover_home.jpg",
    "question": "What should Adam do next?",
    "sub": "Choose the right picture",
    "sfx": {
      "question": "/ebooks/adam/sound/question.mp3",
      "right": "/ebooks/adam/sound/right_answer.mp3",
      "wrong": "/ebooks/adam/sound/wrong_answer.mp3",
      "win": "/ebooks/adam/effect/achivement.mp3"
    },
    "narration": {
      "1": {
        "src": "/ebooks/adam/sound/house_1.mp3",
        "dur": 10.36,
        "split": 5.57
      },
      "5": {
        "src": "/ebooks/adam/sound/house_2.mp3",
        "dur": 11.54,
        "split": 3.81
      },
      "9": {
        "src": "/ebooks/adam/sound/house_3.mp3",
        "dur": 6.1,
        "split": 2
      },
      "13": {
        "src": "/ebooks/adam/sound/house_4.mp3",
        "dur": 8.42,
        "split": 4.1
      },
      "14": {
        "src": "/ebooks/adam/sound/school_1.mp3",
        "dur": 7.06,
        "split": 2.96
      },
      "18": {
        "src": "/ebooks/adam/sound/school_2.mp3",
        "dur": 9.32,
        "split": 4.56
      },
      "22": {
        "src": "/ebooks/adam/sound/school_3.mp3",
        "dur": 11.46,
        "split": 6.9
      },
      "23": {
        "src": "/ebooks/adam/sound/club_1.mp3",
        "dur": 9.08,
        "split": 4.37
      },
      "27": {
        "src": "/ebooks/adam/sound/club_2.mp3",
        "dur": 7.96,
        "split": 3.39
      },
      "31": {
        "src": "/ebooks/adam/sound/club_3.mp3",
        "dur": 13.94,
        "split": 6.98
      },
      "35": {
        "src": "/ebooks/adam/sound/club_4.mp3",
        "dur": 12.18,
        "split": 6.06
      }
    },
    "quizCorrect": {
      "2": "left",
      "6": "left",
      "10": "right",
      "15": "right",
      "19": "left",
      "24": "right",
      "28": "right",
      "32": "left"
    },
    "storyPages": [
      {
        "slide": 1,
        "src": "/ebooks/adam/image/slide_01_1.jpg",
        "ratio": 1.033,
        "caption": "Good morning! The alarm rang and Adam woke up."
      },
      {
        "slide": 1,
        "src": "/ebooks/adam/image/slide_01_2.jpg",
        "ratio": 1.029,
        "caption": "He went into the bathroom to take a shower."
      },
      {
        "slide": 2,
        "src": "/ebooks/adam/image/slide_02_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 2,
        "src": "/ebooks/adam/image/slide_02_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 5,
        "src": "/ebooks/adam/image/slide_05_1.jpg",
        "ratio": 1.006,
        "caption": "Adam started brushing his teeth."
      },
      {
        "slide": 5,
        "src": "/ebooks/adam/image/slide_05_2.jpg",
        "ratio": 1,
        "caption": "Adam tidied up the bathroom after using it."
      },
      {
        "slide": 6,
        "src": "/ebooks/adam/image/slide_06_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 6,
        "src": "/ebooks/adam/image/slide_06_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 9,
        "src": "/ebooks/adam/image/slide_09_1.jpg",
        "ratio": 1.027,
        "caption": "After Adam tidied the bathroom, he made his bed."
      },
      {
        "slide": 9,
        "src": "/ebooks/adam/image/slide_09_2.jpg",
        "ratio": 1,
        "caption": "Adam put on his school clothes."
      },
      {
        "slide": 10,
        "src": "/ebooks/adam/image/slide_10_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 10,
        "src": "/ebooks/adam/image/slide_10_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 13,
        "src": "/ebooks/adam/image/slide_13_1.jpg",
        "ratio": 1,
        "caption": "Adam sat at the kitchen table and ate his breakfast."
      },
      {
        "slide": 13,
        "src": "/ebooks/adam/image/slide_13_2.jpg",
        "ratio": 1,
        "caption": "he would take his bag and say goodbye to his mother."
      },
      {
        "slide": 14,
        "src": "/ebooks/adam/image/slide_14_1.jpg",
        "ratio": 1,
        "caption": "Adam got on the school bus and found a place to sit."
      },
      {
        "slide": 14,
        "src": "/ebooks/adam/image/slide_14_2.jpg",
        "ratio": 1.036,
        "caption": "They started talking to each other."
      },
      {
        "slide": 15,
        "src": "/ebooks/adam/image/slide_15_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 15,
        "src": "/ebooks/adam/image/slide_15_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 18,
        "src": "/ebooks/adam/image/slide_18_1.jpg",
        "ratio": 1.038,
        "caption": "Adam arrived at school and got off the bus."
      },
      {
        "slide": 18,
        "src": "/ebooks/adam/image/slide_18_2.jpg",
        "ratio": 1,
        "caption": "Adam walked calmly down the corridor in line."
      },
      {
        "slide": 19,
        "src": "/ebooks/adam/image/slide_19_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 19,
        "src": "/ebooks/adam/image/slide_19_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 22,
        "src": "/ebooks/adam/image/slide_22_1.jpg",
        "ratio": 1,
        "caption": "Adam entered the classroom and sat in his place."
      },
      {
        "slide": 22,
        "src": "/ebooks/adam/image/slide_22_2.jpg",
        "ratio": 1.069,
        "caption": "The break bell rang and Adam went out."
      },
      {
        "slide": 23,
        "src": "/ebooks/adam/image/slide_23_1.jpg",
        "ratio": 1,
        "caption": "Adam entered the club after school."
      },
      {
        "slide": 23,
        "src": "/ebooks/adam/image/slide_23_2.jpg",
        "ratio": 1,
        "caption": "Adam changed his clothes and went to his trainer."
      },
      {
        "slide": 24,
        "src": "/ebooks/adam/image/slide_24_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 24,
        "src": "/ebooks/adam/image/slide_24_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 27,
        "src": "/ebooks/adam/image/slide_27_1.jpg",
        "ratio": 1.04,
        "caption": "Adam met his coach and saw his friends playing football."
      },
      {
        "slide": 27,
        "src": "/ebooks/adam/image/slide_27_2.jpg",
        "ratio": 1.048,
        "caption": "Adam wanted to play with his friends."
      },
      {
        "slide": 28,
        "src": "/ebooks/adam/image/slide_28_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 28,
        "src": "/ebooks/adam/image/slide_28_2.jpg",
        "ratio": 1.048,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 31,
        "src": "/ebooks/adam/image/slide_31_1.jpg",
        "ratio": 1.048,
        "caption": "He was organized and stood waiting for his turn to play."
      },
      {
        "slide": 31,
        "src": "/ebooks/adam/image/slide_31_2.jpg",
        "ratio": 1.076,
        "caption": "He asked the coach for permission to play with them."
      },
      {
        "slide": 32,
        "src": "/ebooks/adam/image/slide_32_1.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 32,
        "src": "/ebooks/adam/image/slide_32_2.jpg",
        "ratio": 1,
        "caption": "What should Adam do next?"
      },
      {
        "slide": 35,
        "src": "/ebooks/adam/image/slide_35_1.jpg",
        "ratio": 1.049,
        "caption": "Adam stood listening to the coach's instructions."
      },
      {
        "slide": 35,
        "src": "/ebooks/adam/image/slide_35_2.jpg",
        "ratio": 1.043,
        "caption": "Finally, Adam had a great time at the club."
      }
    ],
    "quizAnswer": {
      "2": {
        "src": "/ebooks/adam/image/slide_03_1.jpg",
        "pos": 53
      },
      "6": {
        "src": "/ebooks/adam/image/slide_07_1.jpg",
        "pos": 87
      },
      "10": {
        "src": "/ebooks/adam/image/slide_11_1.jpg",
        "pos": 47
      },
      "15": {
        "src": "/ebooks/adam/image/slide_16_1.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/adam/image/slide_20_1.jpg",
        "pos": 75
      },
      "24": {
        "src": "/ebooks/adam/image/slide_25_1.jpg",
        "pos": 67
      },
      "28": {
        "src": "/ebooks/adam/image/slide_29_1.jpg",
        "pos": 50
      },
      "32": {
        "src": "/ebooks/adam/image/slide_33_1.jpg",
        "pos": 42
      }
    },
    "quizWrong": {
      "2": {
        "src": "/ebooks/adam/image/slide_04_1.jpg",
        "pos": 53
      },
      "6": {
        "src": "/ebooks/adam/image/slide_08_1.jpg",
        "pos": 89
      },
      "10": {
        "src": "/ebooks/adam/image/slide_12_1.jpg",
        "pos": 42
      },
      "15": {
        "src": "/ebooks/adam/image/slide_17_1.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/adam/image/slide_21_1.jpg",
        "pos": 77
      },
      "24": {
        "src": "/ebooks/adam/image/slide_26_1.jpg",
        "pos": 67
      },
      "28": {
        "src": "/ebooks/adam/image/slide_30_1.jpg",
        "pos": 53
      },
      "32": {
        "src": "/ebooks/adam/image/slide_34_1.jpg",
        "pos": 37
      }
    }
  },
  "omar": {
    "key": "omar",
    "island": "Autism",
    "title": "Omar's Beautiful Day",
    "basePath": "/ebooks/omar",
    "background": "/ebooks/omar/image/bg_room.jpg",
    "cover": "/ebooks/omar/image/cover_omar.jpg",
    "back": "/ebooks/omar/image/omar_s16.jpg",
    "profile": "/ebooks/omar/image/cover_omar.jpg",
    "question": "1. Choose the picture where Omar is brushing his teeth.",
    "sub": "Choose the right picture",
    "questions": {
      "2": {
        "title": "Question 1",
        "sub": "Choose the good behavior."
      },
      "6": {
        "title": "Question 2",
        "sub": "Choose school clothes."
      },
      "10": {
        "title": "Question 3",
        "sub": "Choose the good behavior."
      },
      "15": {
        "title": "Question 4",
        "sub": "Choose the banana."
      },
      "19": {
        "title": "Question 5",
        "sub": "Choose the good behavior."
      },
      "25": {
        "title": "Question 6",
        "sub": "Choose the good behavior."
      },
      "29": {
        "title": "Question 7",
        "sub": "Choose the good behavior."
      }
    },
    "questionAudio": {
      "2": "/ebooks/omar/sound/choose_the_good_behavior.mp3",
      "6": "/ebooks/omar/sound/qetion2.mp3",
      "10": "/ebooks/omar/sound/choose_the_good_behavior.mp3",
      "15": "/ebooks/omar/sound/qetion4.mp3",
      "19": "/ebooks/omar/sound/choose_the_good_behavior.mp3",
      "25": "/ebooks/omar/sound/choose_the_good_behavior.mp3",
      "29": "/ebooks/omar/sound/choose_the_good_behavior.mp3"
    },
    "sfx": {
      "question": "",
      "right": "/ebooks/omar/sound/right_answer.mp3",
      "wrong": "/ebooks/omar/sound/wrong_answer.mp3",
      "win": "/ebooks/omar/sound/correct_answer.mp3"
    },
    "narration": {
      "1": {
        "src": "/ebooks/omar/sound/house_page_1.mp3",
        "dur": 6.92,
        "split": 3.37
      },
      "5": {
        "src": "/ebooks/omar/sound/house_page_2.mp3",
        "dur": 6.61,
        "split": 3.75
      },
      "9": {
        "src": "/ebooks/omar/sound/house_page_3.mp3",
        "dur": 5.8,
        "split": 2.79
      },
      "13": {
        "src": "/ebooks/omar/sound/from_house_to_school.mp3",
        "dur": 6.61,
        "split": 3.32
      },
      "14": {
        "src": "/ebooks/omar/sound/school_page_1.mp3",
        "dur": 5.8,
        "split": 2.59
      },
      "18": {
        "src": "/ebooks/omar/sound/school_page_2.mp3",
        "dur": 5.64,
        "split": 2.45
      },
      "22": {
        "src": "/ebooks/omar/sound/school_page_3.mp3",
        "dur": 6.84,
        "split": 3.71
      },
      "23": {
        "src": "/ebooks/omar/sound/from_school_to_club.mp3",
        "dur": 8.12,
        "split": 4.18
      },
      "24": {
        "src": "/ebooks/omar/sound/club_page_1.mp3",
        "dur": 10.03,
        "split": 4.64
      },
      "28": {
        "src": "/ebooks/omar/sound/club_page_2.mp3",
        "dur": 5.41,
        "split": 2.38
      },
      "32": {
        "src": "/ebooks/omar/sound/club_page_3.mp3",
        "dur": 5.41,
        "split": 2.78
      },
      "33": {
        "src": "/ebooks/omar/sound/club_page_4.mp3",
        "dur": 6.03,
        "split": 3.02
      }
    },
    "quizCorrect": {
      "2": "left",
      "6": "right",
      "10": "left",
      "15": "right",
      "19": "left",
      "25": "left",
      "29": "left"
    },
    "storyPages": [
      {
        "slide": 1,
        "src": "/ebooks/omar/image/omar_s1_0.jpg",
        "ratio": 1,
        "caption": "Good morning, Omar!"
      },
      {
        "slide": 1,
        "src": "/ebooks/omar/image/omar_s1_1.jpg",
        "ratio": 1,
        "caption": "Omar washes his face with water to stay clean."
      },
      {
        "slide": 2,
        "src": "/ebooks/omar/image/omar_s2_0.jpg",
        "ratio": 1,
        "caption": "1. Choose the picture where Omar is brushing his teeth.",
        "q": true
      },
      {
        "slide": 2,
        "src": "/ebooks/omar/image/omar_s2_1.jpg",
        "ratio": 1,
        "caption": "1. Choose the picture where Omar is brushing his teeth.",
        "q": true
      },
      {
        "slide": 5,
        "src": "/ebooks/omar/image/omar_s5_0.jpg",
        "ratio": 1,
        "caption": "Omar brushes his teeth."
      },
      {
        "slide": 5,
        "src": "/ebooks/omar/image/omar_s5_1.jpg",
        "ratio": 1,
        "caption": "Omar eats his breakfast using a spoon."
      },
      {
        "slide": 6,
        "src": "/ebooks/omar/image/omar_s6_0.jpg",
        "ratio": 1,
        "caption": "2. Choose the school uniform.",
        "q": true
      },
      {
        "slide": 6,
        "src": "/ebooks/omar/image/omar_s6_1.jpg",
        "ratio": 1,
        "caption": "2. Choose the school uniform.",
        "q": true
      },
      {
        "slide": 9,
        "src": "/ebooks/omar/image/omar_s9_0.jpg",
        "ratio": 1,
        "caption": "Omar gets dressed to prepare for his day."
      },
      {
        "slide": 9,
        "src": "/ebooks/omar/image/omar_s9_1.jpg",
        "ratio": 1,
        "caption": "Omar puts his book inside his school bag."
      },
      {
        "slide": 10,
        "src": "/ebooks/omar/image/omar_s10_0.jpg",
        "ratio": 1,
        "caption": "3. Choose the right way to sit in the car.",
        "q": true
      },
      {
        "slide": 10,
        "src": "/ebooks/omar/image/omar_s10_1.jpg",
        "ratio": 1,
        "caption": "3. Choose the right way to sit in the car.",
        "q": true
      },
      {
        "slide": 13,
        "src": "/ebooks/omar/image/omar_s13_0.jpg",
        "ratio": 1,
        "caption": "Omar fastens his seat belt before the car moves."
      },
      {
        "slide": 13,
        "src": "/ebooks/omar/image/omar_s13_1.jpg",
        "ratio": 1,
        "caption": "Omar arrives at school."
      },
      {
        "slide": 14,
        "src": "/ebooks/omar/image/omar_s14_0.jpg",
        "ratio": 1,
        "caption": "Omar says to his teacher, “Good morning!”"
      },
      {
        "slide": 14,
        "src": "/ebooks/omar/image/omar_s14_1.jpg",
        "ratio": 1,
        "caption": "Omar puts his school bag in its proper place."
      },
      {
        "slide": 18,
        "src": "/ebooks/omar/image/omar_s18_0.jpg",
        "ratio": 1,
        "caption": "Omar chooses the picture of the banana."
      },
      {
        "slide": 18,
        "src": "/ebooks/omar/image/omar_s18_1.jpg",
        "ratio": 1,
        "caption": "Omar asks his teacher for help."
      },
      {
        "slide": 15,
        "src": "/ebooks/omar/image/omar_s15_0.jpg",
        "ratio": 1,
        "caption": "4. Choose the banana.",
        "q": true
      },
      {
        "slide": 15,
        "src": "/ebooks/omar/image/omar_s15_1.jpg",
        "ratio": 1,
        "caption": "4. Choose the banana.",
        "q": true
      },
      {
        "slide": 22,
        "src": "/ebooks/omar/image/omar_s22_0.jpg",
        "ratio": 1,
        "caption": "Omar waits for his turn until his friend finishes playing."
      },
      {
        "slide": 22,
        "src": "/ebooks/omar/image/omar_s22_1.jpg",
        "ratio": 1,
        "caption": "Omar puts his crayons back in his school bag."
      },
      {
        "slide": 19,
        "src": "/ebooks/omar/image/omar_s19_0.jpg",
        "ratio": 1,
        "caption": "5. Choose the boy who waits for his turn.",
        "q": true
      },
      {
        "slide": 19,
        "src": "/ebooks/omar/image/omar_s19_1.jpg",
        "ratio": 1,
        "caption": "5. Choose the boy who waits for his turn.",
        "q": true
      },
      {
        "slide": 23,
        "src": "/ebooks/omar/image/omar_s23_0.jpg",
        "ratio": 1,
        "caption": "Omar! Now it is time to go to the club."
      },
      {
        "slide": 23,
        "src": "/ebooks/omar/image/omar_s23_1.jpg",
        "ratio": 1,
        "caption": "Mama gave Omar his favorite headphones."
      },
      {
        "slide": 24,
        "src": "/ebooks/omar/image/omar_s24_0.jpg",
        "ratio": 1,
        "caption": "Omar arrived at the club with his mother."
      },
      {
        "slide": 24,
        "src": "/ebooks/omar/image/omar_s24_1.jpg",
        "ratio": 1,
        "caption": "Omar entered the changing room."
      },
      {
        "slide": 25,
        "src": "/ebooks/omar/image/omar_s25_0.jpg",
        "ratio": 1,
        "caption": "6. Choose the right way to greet the coach.",
        "q": true
      },
      {
        "slide": 25,
        "src": "/ebooks/omar/image/omar_s25_1.jpg",
        "ratio": 1,
        "caption": "6. Choose the right way to greet the coach.",
        "q": true
      },
      {
        "slide": 28,
        "src": "/ebooks/omar/image/omar_s28_0.jpg",
        "ratio": 1,
        "caption": "Omar says to the coach, “Hello!”"
      },
      {
        "slide": 28,
        "src": "/ebooks/omar/image/omar_s28_1.jpg",
        "ratio": 1,
        "caption": "Omar raises his arms during exercise."
      },
      {
        "slide": 29,
        "src": "/ebooks/omar/image/omar_s29_0.jpg",
        "ratio": 1,
        "caption": "7. Choose the right way to line up.",
        "q": true
      },
      {
        "slide": 29,
        "src": "/ebooks/omar/image/omar_s29_1.jpg",
        "ratio": 1,
        "caption": "7. Choose the right way to line up.",
        "q": true
      },
      {
        "slide": 32,
        "src": "/ebooks/omar/image/omar_s32_0.jpg",
        "ratio": 1,
        "caption": "Omar waits for his turn to play with the ball."
      },
      {
        "slide": 32,
        "src": "/ebooks/omar/image/omar_s32_1.jpg",
        "ratio": 1,
        "caption": "Omar passes the ball to his friend."
      },
      {
        "slide": 33,
        "src": "/ebooks/omar/image/omar_s33_0.jpg",
        "ratio": 1,
        "caption": "Omar asks for water when he feels thirsty."
      },
      {
        "slide": 33,
        "src": "/ebooks/omar/image/omar_s33_1.jpg",
        "ratio": 1,
        "caption": "Omar says goodbye to his friends after playing."
      }
    ],
    "quizAnswer": {
      "2": {
        "src": "/ebooks/omar/image/omar_s3.jpg",
        "pos": 50
      },
      "6": {
        "src": "/ebooks/omar/image/omar_s7.jpg",
        "pos": 50
      },
      "10": {
        "src": "/ebooks/omar/image/omar_s11.jpg",
        "pos": 50
      },
      "15": {
        "src": "/ebooks/omar/image/omar_s16.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/omar/image/omar_s20.jpg",
        "pos": 50
      },
      "25": {
        "src": "/ebooks/omar/image/omar_s26.jpg",
        "pos": 50
      },
      "29": {
        "src": "/ebooks/omar/image/omar_s30.jpg",
        "pos": 50
      }
    },
    "quizWrong": {
      "2": {
        "src": "/ebooks/omar/image/omar_s4.jpg",
        "pos": 50
      },
      "6": {
        "src": "/ebooks/omar/image/omar_s8.jpg",
        "pos": 50
      },
      "10": {
        "src": "/ebooks/omar/image/omar_s12.jpg",
        "pos": 50
      },
      "15": {
        "src": "/ebooks/omar/image/omar_s17.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/omar/image/omar_s21.jpg",
        "pos": 50
      },
      "25": {
        "src": "/ebooks/omar/image/omar_s27.jpg",
        "pos": 50
      },
      "29": {
        "src": "/ebooks/omar/image/omar_s31.jpg",
        "pos": 50
      }
    }
  },
  "tala": {
    "key": "tala",
    "island": "Down syndrome",
    "title": "A Day with Tala",
    "basePath": "/ebooks/tala",
    "background": "/ebooks/tala/image/bg_room.jpg",
    "cover": "/ebooks/tala/image/cover_tala.jpg",
    "back": "/ebooks/tala/image/image57.jpg",
    "profile": "/ebooks/tala/image/cover_tala.jpg",
    "question": "1. Choose the item we use when washing our hands.",
    "sub": "Choose the right picture",
    "questions": {
      "2": {
        "title": "1. Choose the item we use when washing our hands.",
        "sub": ""
      },
      "6": {
        "title": "2. Choose the school uniform.",
        "sub": ""
      },
      "11": {
        "title": "3. Choose the red circle.",
        "sub": ""
      },
      "15": {
        "title": "4. Choose the red apple.",
        "sub": ""
      },
      "19": {
        "title": "5. Choose the correct curved line.",
        "sub": ""
      },
      "25": {
        "title": "6. Choose the right sportswear for the club.",
        "sub": ""
      },
      "29": {
        "title": "7. Choose the right swimming coach.",
        "sub": ""
      }
    },
    "questionAudio": {
      "2": "/ebooks/tala/sound/qetion1.mp3",
      "6": "/ebooks/tala/sound/qetion2.mp3",
      "11": "/ebooks/tala/sound/qetion3.mp3",
      "15": "/ebooks/tala/sound/qetion4.mp3",
      "19": "/ebooks/tala/sound/qetion5.mp3",
      "25": "/ebooks/tala/sound/qetion6.mp3",
      "29": "/ebooks/tala/sound/qetion7.mp3"
    },
    "sfx": {
      "question": "",
      "right": "/ebooks/tala/sound/right_answer.mp3",
      "wrong": "/ebooks/tala/sound/wrong_answer.mp3",
      "win": "/ebooks/tala/sound/correct_answer.mp3"
    },
    "narration": {
      "1": {
        "src": "/ebooks/tala/sound/house_page_1.mp3",
        "dur": 17.48,
        "split": 4.44
      },
      "5": {
        "src": "/ebooks/tala/sound/house_page_2.mp3",
        "dur": 19.64,
        "split": 9.07
      },
      "9": {
        "src": "/ebooks/tala/sound/house_page_3.mp3",
        "dur": 18.83,
        "split": 8.94
      },
      "10": {
        "src": "/ebooks/tala/sound/house_page_4.mp3",
        "dur": 7.81,
        "split": 2.84
      },
      "14": {
        "src": "/ebooks/tala/sound/school_page_1.mp3",
        "dur": 19.41,
        "split": 13.26
      },
      "18": {
        "src": "/ebooks/tala/sound/school_page_2.mp3",
        "dur": 21.79,
        "split": 9.97
      },
      "22": {
        "src": "/ebooks/tala/sound/school_page_4.mp3",
        "dur": 16.2,
        "split": 11.31
      },
      "23": {
        "src": "/ebooks/tala/sound/school_page.mp3",
        "dur": 7.81,
        "split": 4.16
      },
      "24": {
        "src": "/ebooks/tala/sound/return_home.mp3",
        "dur": 10.03,
        "split": 3.97
      },
      "28": {
        "src": "/ebooks/tala/sound/club_page_1.mp3",
        "dur": 9.72,
        "split": 8.29
      },
      "32": {
        "src": "/ebooks/tala/sound/club_page_2.mp3",
        "dur": 15.88,
        "split": 7.39
      },
      "33": {
        "src": "/ebooks/tala/sound/club_page_3.mp3",
        "dur": 14.11,
        "split": 8.5
      },
      "37": {
        "src": "/ebooks/tala/sound/club_page_4.mp3",
        "dur": 14.45,
        "split": 7.77
      }
    },
    "quizCorrect": {
      "2": "left",
      "6": "left",
      "11": "left",
      "15": "left",
      "19": "left",
      "25": "left",
      "29": "right"
    },
    "storyPages": [
      {
        "slide": 1,
        "src": "/ebooks/tala/image/image3.jpg",
        "ratio": 1,
        "caption": "Good morning, Tala!"
      },
      {
        "slide": 1,
        "src": "/ebooks/tala/image/image2.jpg",
        "ratio": 1,
        "caption": "She starts brushing carefully."
      },
      {
        "slide": 2,
        "src": "/ebooks/tala/image/image4.jpg",
        "ratio": 1,
        "caption": "1. Choose the item we use when washing our hands.",
        "q": true
      },
      {
        "slide": 2,
        "src": "/ebooks/tala/image/image5.jpg",
        "ratio": 1,
        "caption": "1. Choose the item we use when washing our hands.",
        "q": true
      },
      {
        "slide": 5,
        "src": "/ebooks/tala/image/image8.jpg",
        "ratio": 1,
        "caption": "Tala’s hands are clean."
      },
      {
        "slide": 5,
        "src": "/ebooks/tala/image/image9.jpg",
        "ratio": 1,
        "caption": "Tala goes to the kitchen for breakfast."
      },
      {
        "slide": 6,
        "src": "/ebooks/tala/image/image10.jpg",
        "ratio": 1,
        "caption": "2. Choose the school uniform.",
        "q": true
      },
      {
        "slide": 6,
        "src": "/ebooks/tala/image/image11.jpg",
        "ratio": 1,
        "caption": "2. Choose the school uniform.",
        "q": true
      },
      {
        "slide": 9,
        "src": "/ebooks/tala/image/image14.jpg",
        "ratio": 1,
        "caption": "She tries to button her shirt one button at a time."
      },
      {
        "slide": 9,
        "src": "/ebooks/tala/image/image15.jpg",
        "ratio": 1,
        "caption": "My school bag is ready!"
      },
      {
        "slide": 10,
        "src": "/ebooks/tala/image/image16.jpg",
        "ratio": 1,
        "caption": "Tala leaves her home holding her mother's hand."
      },
      {
        "slide": 10,
        "src": "/ebooks/tala/image/image17.jpg",
        "ratio": 1,
        "caption": "She arrives at the school gate and walks inside."
      },
      {
        "slide": 14,
        "src": "/ebooks/tala/image/image23.jpg",
        "ratio": 1,
        "caption": "Good morning, teacher!"
      },
      {
        "slide": 14,
        "src": "/ebooks/tala/image/image22.jpg",
        "ratio": 1,
        "caption": "This is a circle!"
      },
      {
        "slide": 11,
        "src": "/ebooks/tala/image/image18.jpg",
        "ratio": 1,
        "caption": "3. Choose the red circle.",
        "q": true
      },
      {
        "slide": 11,
        "src": "/ebooks/tala/image/image19.jpg",
        "ratio": 1,
        "caption": "3. Choose the red circle.",
        "q": true
      },
      {
        "slide": 18,
        "src": "/ebooks/tala/image/image28.jpg",
        "ratio": 1,
        "caption": "This is an apple!"
      },
      {
        "slide": 18,
        "src": "/ebooks/tala/image/image29.jpg",
        "ratio": 1,
        "caption": "Build a big tower with colorful blocks."
      },
      {
        "slide": 15,
        "src": "/ebooks/tala/image/image24.jpg",
        "ratio": 1,
        "caption": "4. Choose the red apple.",
        "q": true
      },
      {
        "slide": 15,
        "src": "/ebooks/tala/image/image25.jpg",
        "ratio": 1,
        "caption": "4. Choose the red apple.",
        "q": true
      },
      {
        "slide": 22,
        "src": "/ebooks/tala/image/image32.jpg",
        "ratio": 1,
        "caption": "Excellent work, Tala!"
      },
      {
        "slide": 22,
        "src": "/ebooks/tala/image/image33.jpg",
        "ratio": 1,
        "caption": "She puts her things back in her bag."
      },
      {
        "slide": 19,
        "src": "/ebooks/tala/image/image30.jpg",
        "ratio": 1,
        "caption": "5. Choose the correct curved line.",
        "q": true
      },
      {
        "slide": 19,
        "src": "/ebooks/tala/image/image31.jpg",
        "ratio": 1,
        "caption": "5. Choose the correct curved line.",
        "q": true
      },
      {
        "slide": 23,
        "src": "/ebooks/tala/image/image35.jpg",
        "ratio": 1,
        "caption": "She waves goodbye to her teacher and friends."
      },
      {
        "slide": 23,
        "src": "/ebooks/tala/image/image34.jpg",
        "ratio": 1,
        "caption": "Tala leaves school with her mother."
      },
      {
        "slide": 24,
        "src": "/ebooks/tala/image/image36.jpg",
        "ratio": 1,
        "caption": "Tala returned home with her mother."
      },
      {
        "slide": 24,
        "src": "/ebooks/tala/image/image37.jpg",
        "ratio": 1,
        "caption": "She was going to sit at the dining table and eat."
      },
      {
        "slide": 25,
        "src": "/ebooks/tala/image/image38.jpg",
        "ratio": 1,
        "caption": "6. Choose the right sportswear for the club.",
        "q": true
      },
      {
        "slide": 25,
        "src": "/ebooks/tala/image/image39.jpg",
        "ratio": 1,
        "caption": "6. Choose the right sportswear for the club.",
        "q": true
      },
      {
        "slide": 28,
        "src": "/ebooks/tala/image/image42.jpg",
        "ratio": 1,
        "caption": "Tala arrived at the club with her mother."
      },
      {
        "slide": 28,
        "src": "/ebooks/tala/image/image43.jpg",
        "ratio": 1,
        "caption": "Tala is changing her clothes in the changing room."
      },
      {
        "slide": 29,
        "src": "/ebooks/tala/image/image45.jpg",
        "ratio": 1,
        "caption": "7. Choose the right swimming coach.",
        "q": true
      },
      {
        "slide": 29,
        "src": "/ebooks/tala/image/image44.jpg",
        "ratio": 1,
        "caption": "7. Choose the right swimming coach.",
        "q": true
      },
      {
        "slide": 32,
        "src": "/ebooks/tala/image/image48.jpg",
        "ratio": 1,
        "caption": "Tala listened to the coach's instructions."
      },
      {
        "slide": 32,
        "src": "/ebooks/tala/image/image49.jpg",
        "ratio": 1,
        "caption": "Tala started warming up and moved."
      },
      {
        "slide": 33,
        "src": "/ebooks/tala/image/image50.jpg",
        "ratio": 1,
        "caption": "Now Tala will learn to move her legs in the water."
      },
      {
        "slide": 33,
        "src": "/ebooks/tala/image/image51.jpg",
        "ratio": 1,
        "caption": "Now the coach will teach Tala to float on the water."
      },
      {
        "slide": 37,
        "src": "/ebooks/tala/image/image56.jpg",
        "ratio": 1,
        "caption": "Tala went into the changing room with her mom."
      },
      {
        "slide": 37,
        "src": "/ebooks/tala/image/image57.jpg",
        "ratio": 1,
        "caption": "Tala going back home with her mother."
      }
    ],
    "quizAnswer": {
      "2": {
        "src": "/ebooks/tala/image/image6.jpg",
        "pos": 50
      },
      "6": {
        "src": "/ebooks/tala/image/image12.jpg",
        "pos": 50
      },
      "11": {
        "src": "/ebooks/tala/image/image20.jpg",
        "pos": 50
      },
      "15": {
        "src": "/ebooks/tala/image/image26.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/tala/image/image26.jpg",
        "pos": 50
      },
      "25": {
        "src": "/ebooks/tala/image/image40.jpg",
        "pos": 50
      },
      "29": {
        "src": "/ebooks/tala/image/image46.jpg",
        "pos": 50
      }
    },
    "quizWrong": {
      "2": {
        "src": "/ebooks/tala/image/image7.jpg",
        "pos": 50
      },
      "6": {
        "src": "/ebooks/tala/image/image13.jpg",
        "pos": 50
      },
      "11": {
        "src": "/ebooks/tala/image/image21.jpg",
        "pos": 50
      },
      "15": {
        "src": "/ebooks/tala/image/image27.jpg",
        "pos": 50
      },
      "19": {
        "src": "/ebooks/tala/image/image27.jpg",
        "pos": 50
      },
      "25": {
        "src": "/ebooks/tala/image/image41.jpg",
        "pos": 50
      },
      "29": {
        "src": "/ebooks/tala/image/image47.jpg",
        "pos": 50
      }
    }
  }
} satisfies Record<
  EbookKey,
  EbookData
>;

/** Chapters inside each story, exactly as split in the Drive originals. */
export type EbookChapterKey = "home" | "school" | "club";

export type EbookChapter = {
  key: EbookChapterKey;
  /** Inclusive original slide range (matches EbookPage.slide). */
  slides: [number, number];
  cover: string;
  /** The picture on the page before "The End": each original chapter has its own. */
  back: string;
  title: { en: string; ar: string };
};

const CHAPTER_TITLES: Record<EbookChapterKey, { en: string; ar: string }> = {
  home: { en: "At Home", ar: "في البيت" },
  school: { en: "At School", ar: "في المدرسة" },
  club: { en: "At the Club", ar: "في النادي" },
};

/** Each Drive chapter's own ending picture (`back:` in its index.html). */
const CHAPTER_BACKS: Record<`${EbookKey}/${EbookChapterKey}`, string> = {
  "adam/home": "slide_13_2.jpg",
  "adam/school": "slide_22_2.jpg",
  "adam/club": "back.jpg",
  "omar/home": "omar_s13_1.jpg",
  "omar/school": "omar_s23_1.jpg",
  "omar/club": "omar_s33_1.jpg",
  "tala/home": "image17.jpg",
  "tala/school": "image34.jpg",
  "tala/club": "image57.jpg",
};

function chapter(
  book: EbookKey,
  key: EbookChapterKey,
  from: number,
  to: number,
): EbookChapter {
  return {
    key,
    slides: [from, to],
    back: `/ebooks/${book}/image/${CHAPTER_BACKS[`${book}/${key}`]}`,
    cover: `/ebooks/${book}/image/cover_${key}.jpg`,
    title: CHAPTER_TITLES[key],
  };
}

/** Chapter slide ranges come from each original's home/school/club index.html. */
export const EBOOK_CHAPTERS: Record<EbookKey, EbookChapter[]> = {
  adam: [chapter("adam", "home", 1, 13), chapter("adam", "school", 14, 22), chapter("adam", "club", 23, 35)],
  omar: [chapter("omar", "home", 1, 13), chapter("omar", "school", 14, 23), chapter("omar", "club", 24, 33)],
  tala: [chapter("tala", "home", 1, 10), chapter("tala", "school", 11, 23), chapter("tala", "club", 24, 37)],
};

export function getChapter(
  bookKey: EbookKey,
  chapterKey: string,
): EbookChapter | undefined {
  return EBOOK_CHAPTERS[bookKey].find((c) => c.key === chapterKey);
}

/** A chapter-scoped view of a book: same maps (keyed by slide), fewer pages. */
export function chapterBook(book: EbookData, ch: EbookChapter): EbookData {
  const [from, to] = ch.slides;
  const inRange = (key: string) => {
    const slide = Number(key);
    return slide >= from && slide <= to;
  };
  const pick = <T>(map: Record<string, T> | undefined): Record<string, T> =>
    Object.fromEntries(
      Object.entries(map ?? {}).filter(([key]) => inRange(key)),
    );
  return {
    ...book,
    cover: ch.cover,
    back: ch.back,
    storyPages: book.storyPages.filter(
      (p) => p.slide >= from && p.slide <= to,
    ),
    narration: pick(book.narration),
    questions: pick(book.questions),
    questionAudio: pick(book.questionAudio),
    quizCorrect: pick(book.quizCorrect),
    quizAnswer: pick(book.quizAnswer),
    quizWrong: pick(book.quizWrong),
  };
}
