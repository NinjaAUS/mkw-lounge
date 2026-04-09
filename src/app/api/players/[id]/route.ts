import { NextRequest, NextResponse } from 'next/server';
import { getPlayerById, getPlayerHistory } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  
  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid player ID' }, { status: 400 });
  }
  
  const player = await getPlayerById(id);
  
  if (!player) {
    return NextResponse.json({ error: 'Player not found' }, { status: 404 });
  }
  
  const history = await getPlayerHistory(id, 30);
  
  return NextResponse.json({ player, history });
}