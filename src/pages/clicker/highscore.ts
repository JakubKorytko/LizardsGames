import { formatClickerScore } from '@shared/api/clicker';
import { jsonResponse, withCors } from '@shared/api/http';

export const prerender = false;

function OPTIONS({ request }: { request: Request }): Response {
  return withCors(new Response(null, { status: 204 }), request);
}

async function readPayload(request: Request): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const json: unknown = await request.json();
    if (typeof json === 'object' && json !== null && 'data' in json) {
      return json.data;
    }
    return undefined;
  }

  const form = await request.formData();
  return form.get('data');
}

function asScoreList(data: unknown): unknown[] {
  const value = typeof data === 'string' ? JSON.parse(data) : data;
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('Invalid score data format');
  }
  return value;
}

async function POST({ request }: { request: Request }): Promise<Response> {
  try {
    const payload = await readPayload(request);
    const formattedScore = formatClickerScore(asScoreList(payload));
    console.log(formattedScore);
    return withCors(
      jsonResponse({ status: 'ok', message: 'Score received' }),
      request,
    );
  } catch (error) {
    console.error('Error processing clicker score:', error);
    return withCors(
      jsonResponse(
        { status: 'error', message: 'Invalid score data format' },
        400,
      ),
      request,
    );
  }
}

export { OPTIONS, POST };
