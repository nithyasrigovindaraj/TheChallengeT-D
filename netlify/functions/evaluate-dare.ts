import { evaluateDareImageOnServer } from '../../src/services/openaiVisionShared';

export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { imageDataUrl, dareDescription } = body;

    if (!imageDataUrl || typeof imageDataUrl !== 'string') {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing imageDataUrl' }) };
    }

    const outcome = await evaluateDareImageOnServer({
      imageDataUrl,
      dareDescription: String(dareDescription || 'Party Dare Challenge'),
      geminiKeys: [
        process.env.GEMINI_API_KEY || '',
        process.env.GEMINI_API_KEY_FALLBACK || ''
      ],
      openaiKeys: [
        process.env.OPENAI_API_KEY || '',
        process.env.OPENAI_API_KEY_FALLBACK || ''
      ]
    });

    if (!outcome.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: outcome.error }) };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outcome.result)
    };
  } catch (err: any) {
    return { statusCode: 500, body: JSON.stringify({ error: err?.message || 'Server error' }) };
  }
};
