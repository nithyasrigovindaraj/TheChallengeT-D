export interface VisionEvaluationPayload {
  status: 'approved' | 'rejected';
  overallConfidence: number;
  aiGeneratedRisk: number;
  dareMatchScore: number;
  livenessScore: number;
  detectedFeatures: string[];
  verdictTitle: string;
  verdictSummary: string;
  provider: 'gemini-vision' | 'openai-vision';
}

export function evaluateWithGeminiVision(params: {
  imageDataUrl: string;
  dareDescription: string;
  keys: string[];
}): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }>;

export function evaluateWithOpenAIVision(params: {
  imageDataUrl: string;
  dareDescription: string;
  keys: string[];
}): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }>;

export function evaluateDareImageOnServer(params: {
  imageDataUrl: string;
  dareDescription: string;
  geminiKeys?: string[];
  openaiKeys?: string[];
}): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }>;

