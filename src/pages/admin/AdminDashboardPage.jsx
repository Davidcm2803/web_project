import { EarningsWidget } from '../../components/admin/EarningsWidget.jsx';
import { TripsStatsChart } from '../../components/admin/TripsStatsChart.jsx';

export function AdminDashboardPage() {
  return (
    <section aria-label="Admin dashboard">
      <div className="admin-widgets-grid">
        <EarningsWidget />
        <TripsStatsChart />
      </div>
    </section>
  );
}
