'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminPage() {
  const [copied, setCopied] = useState(false);

  const webhookUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/api/webhooks/discord`
    : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main>
      <div className="container">
        <Link href="/leaderboard" style={{ marginBottom: '1rem', display: 'inline-block' }}>
          ← Back to Leaderboard
        </Link>
        
        <h1>Admin Panel</h1>
        
        <div style={{ 
          background: '#16213e', 
          padding: '2rem', 
          borderRadius: '12px',
          marginTop: '1rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Discord Bot Integration</h2>
          <p style={{ color: '#888', marginBottom: '1rem' }}>
            Use this webhook endpoint to submit player updates and match results from your Discord bot.
          </p>
          
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Webhook URL:
            </label>
            <div style={{ 
              display: 'flex', 
              gap: '0.5rem', 
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <code style={{ 
                background: '#0f3460', 
                padding: '0.5rem 1rem', 
                borderRadius: '4px',
                wordBreak: 'break-all'
              }}>
                {webhookUrl || '/api/webhooks/discord'}
              </code>
              <button
                onClick={copyToClipboard}
                style={{
                  padding: '0.5rem 1rem',
                  background: copied ? '#2ecc71' : '#7289da',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <h3 style={{ marginBottom: '1rem' }}>Player Update Example:</h3>
          <pre style={{ 
            background: '#0f3460', 
            padding: '1rem', 
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '0.875rem'
          }}>
{`POST /api/webhooks/discord
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "type": "player_update",
  "data": {
    "name": "PlayerName",
    "rank": 42,
    "rating": 1850.5,
    "wins": 150,
    "losses": 50
  }
}`}
          </pre>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Match Result Example:</h3>
          <pre style={{ 
            background: '#0f3460', 
            padding: '1rem', 
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '0.875rem'
          }}>
{`POST /api/webhooks/discord
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "type": "match_result",
  "data": {
    "player1_name": "Player1",
    "player2_name": "Player2",
    "player1_score": 3,
    "player2_score": 1,
    "winner_name": "Player1",
    "played_at": "2026-04-09T12:00:00Z"
  }
}`}
          </pre>

          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            background: '#2ecc71', 
            borderRadius: '8px',
            color: 'white'
          }}>
            <strong>Note:</strong> Set <code style={{ background: 'rgba(0,0,0,0.2)', padding: '0.125rem 0.5rem', borderRadius: '4px' }}>API_KEY</code> in your .env file to require authorization.
          </div>
        </div>
      </div>
    </main>
  );
}