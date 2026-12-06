export interface VisionEvaluationPayload {
  status: 'approved' | 'rejected';
  overallConfidence: number;
  aiGeneratedRisk: number;
  dareMatchScore: number;
  livenessScore: number;
  detectedFeatures: string[];
  verdictTitle: string;
  verdictSummary: string;
  provider: 'openai-vision';
}

interface CallOpenAIVisionParams {
  imageDataUrl: string;
  dareDescription: string;
  keys: string[];
}

/**
 * Evaluates a dare proof image/video-frame using OpenAI GPT-4o-mini Vision.
 * Tries each provided API key in order so fallback key activates automatically if primary fails.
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

  const systemPrompt = `You are the anti-cheat AI referee for a Truth or Dare party game ("Socrates Craft").
Inspect the submitted camera photo or video frame against the assigned Dare challenge.
Detect:
1. Whether the image appears AI-generated (synthetic smoothing, impossible fingers/text, generative diffusion art style, cartoon/render rather than real life, or screenshot of an AI generator) or an unrelated stock/web photo.
2. Whether the image visually matches or plausibly evidences the dare: "${dareDescription}".

Respond ONLY with strict JSON matching this exact schema:
{
  "status": "approved" | "rejected",
  "overallConfidence": number (0-100),
  "aiGeneratedRisk": number (0-100, higher means likely AI-generated or fake/stock),
  "dareMatchScore": number (0-100, how well image matches the dare),
  "livenessScore": number (0-100, real camera photo likelihood),
  "detectedFeatures": string[] (3 to 4 concise bullet points of what you observed),
  "verdictTitle": string (short uppercase verdict),
  "verdictSummary": string (1-2 sentences explaining why it was approved or rejected)
}`;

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
        continue; // Try fallback key
      }

      const data = (await response.json()) as any;
      const rawContent = data?.choices?.[0]?.message?.content;
      if (!rawContent) {
        lastError = 'Empty OpenAI Vision response.';
        continue;
      }

      const parsed = JSON.parse(rawContent);
      const aiRisk = Math.max(0, Math.min(100, Number(parsed.aiGeneratedRisk) || 0));
      const dareMatch = Math.max(0, Math.min(100, Number(parsed.dareMatchScore) || 0));
      const liveness = Math.max(0, Math.min(100, Number(parsed.livenessScore) || 0));
      const confidence = Math.max(0, Math.min(100, Number(parsed.overallConfidence) || 0));
      const approved = parsed.status === 'approved' && aiRisk < 60;

      return {
        ok: true,
        result: {
          status: approved ? 'approved' : 'rejected',
          overallConfidence: confidence,
          aiGeneratedRisk: aiRisk,
          dareMatchScore: dareMatch,
          livenessScore: liveness,
          detectedFeatures: Array.isArray(parsed.detectedFeatures)
            ? parsed.detectedFeatures.slice(0, 4).map(String)
            : ['OpenAI Vision analysis completed'],
          verdictTitle: String(parsed.verdictTitle || (approved ? 'AI VISION: DARE VERIFIED' : 'AI VISION: PROOF REJECTED')),
          verdictSummary: String(parsed.verdictSummary || 'Evaluated by OpenAI GPT-4o-mini Vision.'),
          provider: 'openai-vision'
        }
      };
    } catch (err: any) {
      lastError = err?.message || 'Network error calling OpenAI.';
    }
  }

  return { ok: false, error: lastError };
}
