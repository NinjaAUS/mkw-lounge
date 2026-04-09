import { NextRequest, NextResponse } from 'next/server';
import { upsertPlayer, insertPlayerHistory, insertMatch, getPlayerByName } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const apiKey = process.env.API_KEY;
    
    if (apiKey && authHeader !== `Bearer ${apiKey}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { type, data } = body;

    switch (type) {
      case 'player_update':
        return await handlePlayerUpdate(data);
      
      case 'match_result':
        return await handleMatchResult(data);
      
      default:
        return NextResponse.json(
          { error: 'Invalid event type. Use "player_update" or "match_result"' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handlePlayerUpdate(data: {
  name: string;
  rank?: number | null;
  rating?: number | null;
  wins?: number;
  losses?: number;
}) {
  if (!data.name) {
    return NextResponse.json(
      { error: 'Player name is required' },
      { status: 400 }
    );
  }

  const player = await upsertPlayer({
    name: data.name,
    rank: data.rank ?? null,
    rating: data.rating ?? null,
    wins: data.wins ?? 0,
    losses: data.losses ?? 0
  });

  await insertPlayerHistory(player.id, {
    rank: player.rank,
    rating: player.rating,
    wins: player.wins,
    losses: player.losses
  });

  return NextResponse.json({
    success: true,
    player: {
      id: player.id,
      name: player.name,
      rank: player.rank,
      rating: player.rating,
      wins: player.wins,
      losses: player.losses
    }
  });
}

async function handleMatchResult(data: {
  player1_name: string;
  player2_name: string;
  player1_score: number;
  player2_score: number;
  winner_name?: string;
  played_at?: string;
}) {
  const { player1_name, player2_name, player1_score, player2_score, winner_name, played_at } = data;

  if (!player1_name || !player2_name) {
    return NextResponse.json(
      { error: 'Both player names are required' },
      { status: 400 }
    );
  }

  const player1 = await getPlayerByName(player1_name);
  const player2 = await getPlayerByName(player2_name);

  if (!player1 || !player2) {
    return NextResponse.json(
      { error: 'One or both players not found. Create players first using player_update.' },
      { status: 400 }
    );
  }

  let winner_id: number | null = null;
  if (winner_name) {
    const winner = await getPlayerByName(winner_name);
    winner_id = winner?.id ?? null;
  }

  const match = await insertMatch({
    player1_id: player1.id,
    player2_id: player2.id,
    player1_score,
    player2_score,
    winner_id,
    played_at: played_at ? new Date(played_at).toISOString() : new Date().toISOString()
  });

  return NextResponse.json({
    success: true,
    match: {
      id: match.id,
      player1: player1.name,
      player2: player2.name,
      score: `${player1_score} - ${player2_score}`,
      winner: winner_name || null,
      played_at: match.played_at
    }
  });
}