import { getPlayers, getTotalPlayersCount } from '@/lib/db';
import PlayerTable from '@/components/PlayerTable';
import SearchForm from '@/components/SearchForm';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: {
    page?: string;
    search?: string;
  };
}

export default async function LeaderboardPage({ searchParams }: PageProps) {
  const page = parseInt(searchParams.page || '1');
  const limit = 50;
  const offset = (page - 1) * limit;
  const search = searchParams.search;

  const [players, total] = await Promise.all([
    getPlayers(limit, offset, search),
    getTotalPlayersCount()
  ]);
  
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container">
      <h1>Leaderboard</h1>
      <SearchForm />
      <PlayerTable players={players} />
      <Pagination currentPage={page} totalPages={totalPages} search={search} />
    </div>
  );
}

function Pagination({ 
  currentPage, 
  totalPages,
  search 
}: { 
  currentPage: number; 
  totalPages: number;
  search?: string;
}) {
  const pages = [];
  const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
  
  for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
    pages.push(i);
  }

  return (
    <div className="pagination">
      {currentPage > 1 && (
        <a href={`/leaderboard?page=${currentPage - 1}${searchParam}`}>← Prev</a>
      )}
      {pages.map(page => (
        <a 
          key={page} 
          href={`/leaderboard?page=${page}${searchParam}`}
          className={page === currentPage ? 'active' : ''}
        >
          {page}
        </a>
      ))}
      {currentPage < totalPages && (
        <a href={`/leaderboard?page=${currentPage + 1}${searchParam}`}>Next →</a>
      )}
    </div>
  );
}