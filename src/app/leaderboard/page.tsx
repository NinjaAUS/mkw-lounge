'use client';

import { useEffect, useState } from 'react';
import PlayerTable from '@/components/PlayerTable';
import SearchForm from '@/components/SearchForm';

interface Player {
  id: number;
  name: string;
  rank: number | null;
  rating: number | null;
  wins: number;
  losses: number;
  last_updated: string;
}

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchPlayers();
  }, [page]);

  const fetchPlayers = async (search?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', '50');
      if (search) params.set('search', search);
      
      const res = await fetch(`/api/players?${params}`);
      const data = await res.json();
      
      setPlayers(data.players);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to fetch players:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (search: string) => {
    setPage(1);
    fetchPlayers(search || undefined);
  };

  const pages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(totalPages, page + 2); i++) {
    pages.push(i);
  }

  return (
    <div className="container">
      <h1>Leaderboard</h1>
      <SearchForm onSearch={handleSearch} />
      {loading ? (
        <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading...</p>
      ) : (
        <>
          <PlayerTable players={players} />
          <div className="pagination">
            {page > 1 && (
              <button onClick={() => setPage(page - 1)}>← Prev</button>
            )}
            {pages.map(p => (
              <button 
                key={p} 
                onClick={() => setPage(p)}
                className={p === page ? 'active' : ''}
              >
                {p}
              </button>
            ))}
            {page < totalPages && (
              <button onClick={() => setPage(page + 1)}>Next →</button>
            )}
          </div>
        </>
      )}
    </div>
  );
}