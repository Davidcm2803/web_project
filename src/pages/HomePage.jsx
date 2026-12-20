import { useTrips } from '../hooks/useTrips.js';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { SectionTitle } from '../components/common/SectionTitle.jsx';
import { BelongGallery } from '../components/home/BelongGallery.jsx';
import { HotDealsCarousel } from '../components/home/HotDealsCarousel.jsx';
import { LocalEventsCalendar } from '../components/home/LocalEventsCalendar.jsx';
import { ReviewsBanner } from '../components/home/ReviewsBanner.jsx';

export function HomePage() {
  const { trips, loading, error } = useTrips();

  return (
    <>
      <HeroSection />

      <SectionTitle
        title="BELONG"
        subtitle="Pick a certain destination and go ahead!"
      />
      <BelongGallery trips={trips} loading={loading} error={error} />

      <SectionTitle
        title="HOT DEALS"
        subtitle="Use our special offers for exploring the world"
      />
      <HotDealsCarousel trips={trips} loading={loading} />

      <SectionTitle
        title="Local Events"
        subtitle="Here you can find the best local events in San Jose"
      />
      <LocalEventsCalendar />

      <ReviewsBanner />
    </>
  );
}
