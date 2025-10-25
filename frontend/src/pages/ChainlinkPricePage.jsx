import React, { useEffect, useState } from 'react';

const styles = {
  container: {
    backgroundColor: '#000000',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(212,175,55,0.2)',
    padding: 24,
    borderRadius: 12,
    maxWidth: 480,
    textAlign: 'center'
  },
  symbol: {
    color: '#D4AF37',
    fontSize: 18,
    fontWeight: 700
  },
  price: {
    color: '#FFFFFF',
    fontSize: 36,
    marginTop: 8
  },
  timestamp: {
    color: 'rgba(212,175,55,0.7)',
    fontSize: 12,
    marginTop: 6
  }
};

export default function ChainlinkPricePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchPrice() {
    try {
      setLoading(true);
      const res = await fetch('/api/chainlink/price');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch');
      setData(json);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPrice();
    const id = setInterval(fetchPrice, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {loading ? <div style={{color:'#D4AF37'}}>Loading...</div> : error ? <div style={{color:'#ff6b6b'}}>{error}</div> : (
          <>
            <div style={styles.symbol}>{data.symbol || 'PRICE'}</div>
            <div style={styles.price}>{data.price !== undefined ? data.price : data.raw}</div>
            <div style={styles.timestamp}>Updated: {new Date((data.timestamp||Date.now()/1000)*1000).toLocaleString()}</div>
          </>
        )}
      </div>
    </div>
  );
}
