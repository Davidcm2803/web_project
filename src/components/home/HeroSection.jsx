import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';

export function HeroSection() {
  return (
    <div className="MainImage">
      <img src="/asset/main.png" alt="San José, Costa Rica" />
      <div className="imagetext">
        <h3>From $80</h3>
        <p>Full day</p>
        <h1>
          Welcome
          <br />
          San Jose
        </h1>
        <p>Discover Chepe at night</p>
        <Link to={ROUTES.TOURS} className="mainButton">
          Read more
        </Link>
      </div>
    </div>
  );
}
