import React, { useState, useEffect } from 'react';

const API = 'http://127.0.0.1:5000';

export default function App() {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [result, setResult] = useState(null);
  const [recentUrls, setRecentUrls] = useState([]);

  // Fetch recent URLs on mount
  useEffect(() => {
    fetch(`${API}/api/recent`)
      .then(res => res.json())
      .then(data => setRecentUrls(data))
      .catch(err => console.error(err));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);

    try {
      const res = await fetch(`${API}/api/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, customAlias: customAlias || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setUrl('');
        setCustomAlias('');
        setRecentUrls([data, ...recentUrls]); // prepend new URL
      } else {
        setResult({ error: data.error || 'Error' });
      }
    } catch (err) {
      setResult({ error: 'Network error' });
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>URL Shortener</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            placeholder="Enter long URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={{ width: '100%', padding: 8 }}
            required
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <input
            placeholder="Custom alias (optional)"
            value={customAlias}
            onChange={(e) => setCustomAlias(e.target.value)}
            style={{ width: '50%', padding: 8 }}
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Shorten</button>
        </div>
      </form>

      {result && (
        <div style={{ marginTop: 16 }}>
          {result.error ? (
            <div style={{ color: 'red' }}>{result.error}</div>
          ) : (
            <div>
              Short URL:{' '}
              <a href={result.shortUrl} target="_blank" rel="noreferrer">
                {result.shortUrl}
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(result.shortUrl)}
                style={{ marginLeft: 8 }}
              >
                Copy
              </button>
            </div>
          )}
        </div>
      )}

      {recentUrls.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Recently Shortened URLs</h3>
          <ul>
            {recentUrls.map((u, i) => (
              <li key={i}>
                <a href={u.shortUrl} target="_blank" rel="noreferrer">{u.shortUrl}</a> → {u.longUrl}
                <button onClick={() => navigator.clipboard.writeText(u.shortUrl)} style={{ marginLeft: 8 }}>Copy</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
