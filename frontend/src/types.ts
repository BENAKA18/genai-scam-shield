export interface AnalysisResult {
  id: number;
  message: string;
  risk_score: number;
  category: string;
  red_flags: string[];
  explanation: string;
  recommendations: string[];
  verdict: "Likely Safe" | "Suspicious" | "Likely Scam" | "Highly Likely Scam";
  created_at: string;
}
