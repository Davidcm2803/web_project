import { useState, useEffect } from 'react';

const CAROUSEL_IMAGES = [
  { src: '/admin-images/admin1.jpg', alt: 'San José landscape 1' },
  { src: '/admin-images/admin2.jpg', alt: 'San José landscape 2' },
  { src: '/admin-images/admin3.jpg', alt: 'San José landscape 3' },
  { src: '/admin-images/admin4.jpg', alt: 'San José landscape 4' },
];

export function AdminAuthCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="admin-auth-right" aria-hidden="true">
      <div className="admin-carousel">
        {CAROUSEL_IMAGES.map((img, index) => (
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            className={`admin-carousel-img ${index === activeIndex ? 'active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
