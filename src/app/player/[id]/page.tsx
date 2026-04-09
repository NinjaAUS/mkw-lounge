import { getPlayerById, getPlayerHistory } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import PlayerCharts from '@/components/PlayerCharts';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function PlayerPage({ params }: PageProps) {
  const id = parseInt(params.id);
  
  if (isNaN(id)) {
    notFound();
  }

  const player = await getPlayerById(id);
  
  if (!player) {
    notFound();
  }

  const history = await getPlayerHistory(id, 30);
  const winRate = player.wins + player.losses > 0 
    ? ((player.wins / (player.wins + player.losses)) * 100).toFixed(1)
    : '0';

  return (
    <div className="container">
      <Link href="/leaderboard" style={{ marginBottom: '1rem', display: 'inline-block' }}>
        ← Back to Leaderboard
      </Link>
      
      <div className="player-stats">
        <h1>{player.name}</h1>
        <p style={{ color: '#888', marginTop: '0.5rem' }}>
          {player.rank !== null ? `Rank #${player.rank}` : 'Unranked'}
        </p>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Rating</div>
            <div className="value">{player.rating?.toFixed(2) || 'N/A'}</div>
          </div>
          <div className="stat-card">
            <div className="label">Wins</div>
            <div className="value" style={{ color: '#2ecc71' }}>{player.wins}</div>
          </div>
          <div className="stat-card">
            <div className="label">Losses</div>
            <div className="value" style={{ color: '#e74c3c' }}>{player.losses}</div>
          </div>
          <div className="stat-card">
            <div className="label">Win Rate</div>
            <div className="value">{winRate}%</div>
          </div>
        </div>
      </div>

      {history.length > 1 && (
        <PlayerCharts history={history} playerName={player.name} />
      )}
    </div>
  );
}