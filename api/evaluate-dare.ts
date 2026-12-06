import { evaluateWithOpenAIVision } from '../src/services/openaiVisionShared';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { imageDataUrl, dareDescription } = body;

    if (!imageDataUrl || typeof imageDataUrl !== 'string') {
      res.status(400).json({ error: 'Missing imageDataUrl' });
      return;
    }

    const keys = [
      process.env.OPENAI_API_KEY || '',
      process.env.OPENAI_API_KEY_FALLBACK || ''
    ];

    const outcome = await evaluateWithOpenAIVision({
      imageDataUrl,
      dareDescription: String(dareDescription || 'Party Dare Challenge'),
      keys
    });

    if (!outcome.ok) {
      res.status(502).json({ error: outcome.error });
      return;
    }

    res.status(200).json(outcome.result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Server evaluation error' });
  }
}
