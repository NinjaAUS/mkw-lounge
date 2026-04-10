import puppeteer from 'puppeteer';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Error: Missing environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function scrapeLadder(type = 'rt') {
  console.log(`Scraping ${type.toUpperCase()} ladder...`);
  
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    const url = `https://mkwlounge.gg/ladder/?ladder_type=${type}&hide_unranked=0&full=1`;
    
    console.log(`Navigating to: ${url}`);
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 120000
    });

    await page.waitForSelector('table tbody tr', { timeout: 30000 });

    const players = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const data = [];

      rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        
        // Cell 1: Rank
        // Cell 2: Player name
        // Cell 4: LR (ladder rating)
        
        const rankText = cells[1]?.textContent?.trim() || '';
        const name = cells[2]?.textContent?.trim() || '';
        const lrText = cells[4]?.textContent?.trim() || '';

        const rank = parseInt(rankText) || null;
        const rating = parseFloat(lrText) || null;

        if (name && rank) {
          data.push({ 
            name, 
            rank, 
            rating,
            wins: 0,
            losses: 0
          });
        }
      });

      return data;
    });

    console.log(`Found ${players.length} players`);
    return players;
  } finally {
    await browser.close();
  }
}

async function upsertPlayer(player) {
  const { data, error } = await supabase
    .from('players')
    .upsert({
      name: player.name,
      rank: player.rank,
      rating: player.rating,
      wins: player.wins,
      losses: player.losses
    }, { onConflict: 'name' })
    .select()
    .single();

  if (error) {
    console.error(`Error inserting ${player.name}:`, error.message);
    return null;
  }
  return data;
}

async function insertHistory(playerId, player) {
  await supabase
    .from('player_history')
    .insert({
      player_id: playerId,
      rank: player.rank,
      rating: player.rating,
      wins: player.wins,
      losses: player.losses
    });
}

async function main() {
  const ladderType = process.argv[2] || 'rt';
  
  console.log(`Starting scrape for ${ladderType.toUpperCase()} ladder...`);
  console.log('');
  
  const players = await scrapeLadder(ladderType);
  
  if (players.length === 0) {
    console.log('No players found. Check if the site is accessible.');
    return;
  }
  
  console.log('');
  console.log('Uploading to database...');
  
  // Clear existing data first
  console.log('Clearing existing players...');
  await supabase.from('player_history').delete().neq('id', 0);
  await supabase.from('players').delete().neq('id', 0);
  
  let success = 0;
  let failed = 0;

  for (let i = 0; i < players.length; i++) {
    const player = players[i];
    try {
      process.stdout.write(`\rProcessing: ${i + 1}/${players.length} - ${player.name}                    `);
      
      const inserted = await upsertPlayer(player);
      
      if (inserted) {
        await insertHistory(inserted.id, player);
        success++;
      } else {
        failed++;
      }
    } catch (err) {
      console.error(`\nFailed to process ${player.name}:`, err.message);
      failed++;
    }
  }

  console.log('');
  console.log('');
  console.log('=== Summary ===');
  console.log(`Total players: ${players.length}`);
  console.log(`Success: ${success}`);
  console.log(`Failed: ${failed}`);
}

main().catch(console.error);