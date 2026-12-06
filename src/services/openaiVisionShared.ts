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

interface CallOpenAIVisionParams {
  imageDataUrl: string;
  dareDescription: string;
  keys: string[];
}

interface CallServerDareEvaluationParams {
  imageDataUrl: string;
  dareDescription: string;
  geminiKeys?: string[];
  openaiKeys?: string[];
}

function buildRefereePrompt(dareDescription: string): string {
  return `You are the anti-cheat AI referee for a Truth or Dare party game ("Socrates Craft").
Inspect the submitted camera photo or video frame against the assigned Dare challenge: "${dareDescription}".
Detect:
1. Whether the image appears AI-generated, a 3D render/cartoon/illustration, or an unrelated stock/web screenshot rather than a real camera photo or real-world video clip.
2. Whether the image visually matches or plausibly evidences the dare: "${dareDescription}".

Respond ONLY with strict JSON matching this exact schema:
{
  "status": "approved" | "rejected",
  "overallConfidence": number (0-100),
  "aiGeneratedRisk": number (0-100, higher means likely AI-generated, 3D render, or fake/stock),
  "dareMatchScore": number (0-100, how well image matches the dare),
  "livenessScore": number (0-100, real camera photo likelihood),
  "detectedFeatures": string[] (3 to 4 concise bullet points of what you observed),
  "verdictTitle": string (short uppercase verdict),
  "verdictSummary": string (1-2 sentences explaining why it was approved or rejected)
}`;
}

function parseDataUrl(imageDataUrl: string): { mimeType: string; base64Data: string } | null {
  const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64Data: match[2] };
}

function normalizeVerdict(
  parsed: any,
  provider: 'gemini-vision' | 'openai-vision'
): VisionEvaluationPayload {
  const aiRisk = Math.max(0, Math.min(100, Number(parsed.aiGeneratedRisk) || 0));
  const dareMatch = Math.max(0, Math.min(100, Number(parsed.dareMatchScore) || 0));
  const liveness = Math.max(0, Math.min(100, Number(parsed.livenessScore) || 0));
  const confidence = Math.max(0, Math.min(100, Number(parsed.overallConfidence) || 0));
  const approved = parsed.status === 'approved' && aiRisk < 60;

  return {
    status: approved ? 'approved' : 'rejected',
    overallConfidence: confidence,
    aiGeneratedRisk: aiRisk,
    dareMatchScore: dareMatch,
    livenessScore: liveness,
    detectedFeatures: Array.isArray(parsed.detectedFeatures)
      ? parsed.detectedFeatures.slice(0, 4).map(String)
      : [`${provider === 'gemini-vision' ? 'Gemini 2.5 Flash' : 'OpenAI'} Vision analysis completed`],
    verdictTitle: String(
      parsed.verdictTitle || (approved ? 'AI VISION: DARE VERIFIED' : 'AI VISION: PROOF REJECTED')
    ),
    verdictSummary: String(parsed.verdictSummary || 'Evaluated by Multimodal Vision AI.'),
    provider
  };
}

/**
 * Evaluates a dare proof image/video-frame using Google Gemini 2.5 Flash Vision.
 */
export async function evaluateWithGeminiVision({
  imageDataUrl,
  dareDescription,
  keys
}: CallOpenAIVisionParams): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }> {
  const validKeys = keys.map(k => k.trim()).filter(Boolean);
  if (validKeys.length === 0) {
    return { ok: false, error: 'No Gemini API keys configured on server.' };
  }

  const parsedImg = parseDataUrl(imageDataUrl);
  if (!parsedImg) {
    return { ok: false, error: 'Invalid base64 image data URL.' };
  }

  const prompt = buildRefereePrompt(dareDescription);
  let lastError = 'Gemini evaluation failed.';

  for (const apiKey of validKeys) {
    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: parsedImg.mimeType,
                      data: parsedImg.base64Data
                    }
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 450,
              responseMimeType: 'application/json'
            }
          })
        }
      );

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as any;
        lastError = errData?.error?.message || `Gemini HTTP ${response.status}`;
        continue;
      }

      const data = (await response.json()) as any;
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        lastError = 'Empty Gemini Vision response.';
        continue;
      }

      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        ok: true,
        result: normalizeVerdict(parsed, 'gemini-vision')
      };
    } catch (err: any) {
      lastError = err?.message || 'Network error calling Gemini.';
    }
  }

  return { ok: false, error: lastError };
}

/**
 * Evaluates a dare proof image/video-frame using OpenAI GPT-4o-mini Vision.
 */
export async function evaluateWithOpenAIVision({
  imageDataUrl,
  dareDescription,
  keys
}: CallOpenAIVisionParams): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }> {
  const validKeys = keys.map(k => k.trim()).filter(Boolean);
  if (validKeys.length === 0) {
    return { ok: false, error: 'No OpenAI API keys configured on server.' };
  }

  const systemPrompt = buildRefereePrompt(dareDescription);
  let lastError = 'OpenAI evaluation failed.';

  for (const apiKey of validKeys) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          max_tokens: 380,
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Assigned Dare Challenge: "${dareDescription}". Evaluate if this submission is a real human camera capture matching the dare.`
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageDataUrl,
                    detail: 'low'
                  }
                }
              ]
            }
          ]
        })
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as any;
        lastError = errData?.error?.message || `OpenAI HTTP ${response.status}`;
        continue;
      }

      const data = (await response.json()) as any;
      const rawContent = data?.choices?.[0]?.message?.content;
      if (!rawContent) {
        lastError = 'Empty OpenAI Vision response.';
        continue;
      }

      const parsed = JSON.parse(rawContent);
      return {
        ok: true,
        result: normalizeVerdict(parsed, 'openai-vision')
      };
    } catch (err: any) {
      lastError = err?.message || 'Network error calling OpenAI.';
    }
  }

  return { ok: false, error: lastError };
}

/**
 * Tries Google Gemini 2.5 Flash Vision first, then falls back to OpenAI Vision if needed.
 */
export async function evaluateDareImageOnServer({
  imageDataUrl,
  dareDescription,
  geminiKeys = [],
  openaiKeys = []
}: CallServerDareEvaluationParams): Promise<{ ok: true; result: VisionEvaluationPayload } | { ok: false; error: string }> {
  const errors: string[] = [];

  if (geminiKeys.some(k => k.trim())) {
    const gemRes = await evaluateWithGeminiVision({
      imageDataUrl,
      dareDescription,
      keys: geminiKeys
    });
    if (gemRes.ok) return gemRes;
    errors.push(`Gemini: ${gemRes.error}`);
  }

  if (openaiKeys.some(k => k.trim())) {
    const oaiRes = await evaluateWithOpenAIVision({
      imageDataUrl,
      dareDescription,
      keys: openaiKeys
    });
    if (oaiRes.ok) return oaiRes;
    errors.push(`OpenAI: ${oaiRes.error}`);
  }

  return {
    ok: false,
    error: errors.join(' | ') || 'No server Vision AI keys configured.'
  };
}
