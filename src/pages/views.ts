import { getViews } from '@entities/game';

export const prerender = false;

export async function GET() {
  return Response.json(await getViews());
}
