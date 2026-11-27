import axios from "axios";

const aiApi = axios.create({
  baseURL: import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:8000",
  timeout: 300000,
});

export async function analyzeVoiceAudio(audioBlob, filename) {
  const formData = new FormData();
  formData.append("file", audioBlob, filename);
  const { data } = await aiApi.post("/analyze", formData);
  return data;
}
