import { useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { TourCard } from '../common/TourCard.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { filterDiscountTours, getRandomItems } from '../../utils/formatters.js';

export function HotDealsCarousel({ trips, loading }) {
  const selectedDeals = useMemo(() => {
    const discounted = filterDiscountTours(trips);
    return getRandomItems(discounted, 7);
  }, [trips]);

  if (loading) {
    return <LoadingSpinner label="Loading hot deals..." />;
  }

  if (selectedDeals.length === 0) {
    return <p className="empty-state">No special deals available right now.</p>;
  }

  return (
    <section className="Carossuel" aria-label="Hot deals carousel">
      <Swiper
        className="deals-swiper"
        modules={[Pagination, Navigation, Autoplay]}
        loop={selectedDeals.length > 3}
        spaceBetween={24}
        pagination={{ clickable: true, dynamicBullets: true }}
        navigation
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        breakpoints={{
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
      >
        {selectedDeals.map((tour, index) => (
          <SwiperSlide key={tour.id || `${tour.titulo}-${index}`}>
            <TourCard tour={tour} variant="carousel" />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
