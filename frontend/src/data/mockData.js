export const emotionMeta = {
  happy: { label: "Happy", color: "#fbbf24", icon: "☀" },
  calm: { label: "Calm", color: "#22d3ee", icon: "◌" },
  neutral: { label: "Neutral", color: "#a78bfa", icon: "◉" },
  sad: { label: "Sad", color: "#60a5fa", icon: "☂" },
  angry: { label: "Angry", color: "#fb7185", icon: "ϟ" },
};

export const weeklyMood = [
  { day: "Mon", calm: 58, happy: 27, neutral: 15 },
  { day: "Tue", calm: 44, happy: 35, neutral: 21 },
  { day: "Wed", calm: 66, happy: 22, neutral: 12 },
  { day: "Thu", calm: 51, happy: 31, neutral: 18 },
  { day: "Fri", calm: 72, happy: 19, neutral: 9 },
  { day: "Sat", calm: 62, happy: 28, neutral: 10 },
  { day: "Sun", calm: 78, happy: 15, neutral: 7 },
];

export const emotionDistribution = [
  { name: "Calm", value: 42, color: "#22d3ee" },
  { name: "Happy", value: 26, color: "#fbbf24" },
  { name: "Neutral", value: 18, color: "#a78bfa" },
  { name: "Sad", value: 9, color: "#60a5fa" },
  { name: "Angry", value: 5, color: "#fb7185" },
];

export const sampleAnalyses = [
  { id: "sample-1", emotion: "calm", confidence: 0.91, date: "2026-03-19T10:42:00", duration: "0:18", source: "Voice recording" },
  { id: "sample-2", emotion: "happy", confidence: 0.86, date: "2026-03-18T16:08:00", duration: "0:24", source: "Uploaded audio" },
  { id: "sample-3", emotion: "neutral", confidence: 0.78, date: "2026-03-17T09:15:00", duration: "0:31", source: "Voice recording" },
  { id: "sample-4", emotion: "calm", confidence: 0.89, date: "2026-03-16T13:26:00", duration: "0:16", source: "Uploaded audio" },
  { id: "sample-5", emotion: "sad", confidence: 0.73, date: "2026-03-15T11:50:00", duration: "0:22", source: "Voice recording" },
];

export const historyStorageKey = "moodsense.demo-history";
