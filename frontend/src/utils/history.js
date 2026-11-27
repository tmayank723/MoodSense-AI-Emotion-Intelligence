export const historyStorageKey = "moodsense.analysis-history";

export function getAnalysisHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(historyStorageKey) || "[]");
    return Array.isArray(saved)
      ? saved.sort((a, b) => new Date(b.date) - new Date(a.date))
      : [];
  } catch (error) {
    console.error("Could not read MoodSense analysis history.", error);
    return [];
  }
}

export function saveAnalysis(analysis) {
  try {
    const saved = JSON.parse(localStorage.getItem(historyStorageKey) || "[]");
    localStorage.setItem(historyStorageKey, JSON.stringify([analysis, ...saved]));
  } catch (error) {
    console.error("Could not save MoodSense analysis history.", error);
    throw new Error("Your analysis is ready, but it could not be saved in this browser.");
  }
}

export function clearAnalysisHistory() {
  localStorage.removeItem(historyStorageKey);
}
