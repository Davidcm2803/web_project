import { useState, useEffect, useMemo } from 'react';
import {
  DEFAULT_TOUR_FALLBACK,
  getFallbackTourImage,
  resolveTourImage,
} from '../../utils/imageResolver.js';

export function SafeImage({
  src,
  alt = '',
  title = '',
  category = '',
  fallbackSrc,
  className = '',
  loading = 'lazy',
  ...rest
}) {
  const primarySrc = useMemo(
    () => resolveTourImage(src, { title, category }),
    [src, title, category]
  );

  const backupSrc = useMemo(
    () => fallbackSrc || getFallbackTourImage({ title, category }),
    [fallbackSrc, title, category]
  );

  const [currentSrc, setCurrentSrc] = useState(primarySrc);
  const [fallbackStep, setFallbackStep] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCurrentSrc(primarySrc);
    setFallbackStep(0);
    setLoaded(false);
  }, [primarySrc]);

  const handleError = () => {
    if (fallbackStep === 0 && currentSrc !== backupSrc) {
      setCurrentSrc(backupSrc);
      setFallbackStep(1);
    } else if (fallbackStep <= 1 && currentSrc !== DEFAULT_TOUR_FALLBACK) {
      setCurrentSrc(DEFAULT_TOUR_FALLBACK);
      setFallbackStep(2);
    } else {
      setLoaded(true);
    }
  };

  const isExternal =
    currentSrc.startsWith('http://') || currentSrc.startsWith('https://');

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      referrerPolicy={isExternal ? 'no-referrer' : undefined}
      onLoad={() => setLoaded(true)}
      onError={handleError}
      className={`safe-img ${loaded ? 'safe-img--loaded' : ''} ${className}`.trim()}
      {...rest}
    />
  );
}
