import { useState, useEffect, useCallback } from 'react';

function generateEarnings() {
  return (Math.random() * (8000 - 3000) + 3000).toFixed(2);
}

export function EarningsWidget() {
  const [earnings, setEarnings] = useState('5000');
  const [progress, setProgress] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 4;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [cycle]);

  const handleRefresh = useCallback(() => {
    setEarnings(generateEarnings());
    setCycle((prev) => prev + 1);
  }, []);

  return (
    <div className="earnings-card">
      <div className="earnings-title">Ganancias Aproximadas</div>
      <div className="earnings-value" id="earnings">
        ${earnings}
      </div>
      <div className="earnings-currency">USD</div>

      <div className="earnings-progress-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="earnings-progress-fill"
          style={{ width: `${progress}%` }}
        />
        <span className="earnings-progress-label">{progress}%</span>
      </div>

      <button
        type="button"
        className="admin-green-btn"
        onClick={handleRefresh}
      >
        Actualizar Ganancias
      </button>
    </div>
  );
}
