import { useState, useEffect } from 'react';
import { getReviews } from '../../services/firebase/reviewsService.js';
import { generateStars } from '../../utils/formatters.js';

export function ReviewsBanner() {
  const [reviews, setReviews] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    getReviews()
      .then((data) => {
        if (active && data.length > 0) {
          setReviews(data);
        }
      })
      .catch(() => {
        if (active) setReviews([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reviews.length <= 1) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [reviews.length]);

  const currentReview = reviews[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <section className="FooterImage" aria-label="User reviews">
      <img src="/asset/Resenas2.jpg" className="hero-image" alt="Paisaje de Reseñas" />

      <div className="reviews-banner-content">
        <img src="/icon.png" className="iconFooter" alt="Chepe Trips icon" />

        <div className="footertext">
          <h2>What people say about us</h2>
          <p>Check the reviews by Chepetrips users!</p>
        </div>

        {currentReview && (
          <div className="reviews-overlay" aria-live="polite">
            {reviews.length > 1 && (
              <button
                type="button"
                className="reviews-nav-btn reviews-nav-prev"
                aria-label="Previous review"
                onClick={handlePrev}
              >
                &#10094;
              </button>
            )}

            <div className="review-slide">
              <h3>{currentReview.name}</h3>
              <div className="review-stars" aria-label={`${currentReview.stars} out of 5 stars`}>
                {generateStars(currentReview.stars)}
              </div>
              <p>{currentReview.text}</p>
            </div>

            {reviews.length > 1 && (
              <button
                type="button"
                className="reviews-nav-btn reviews-nav-next"
                aria-label="Next review"
                onClick={handleNext}
              >
                &#10095;
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
