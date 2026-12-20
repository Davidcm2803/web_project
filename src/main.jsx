import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import './styles/navbar.css';
import './styles/authModal.css';
import './styles/footer.css';
import './styles/home.css';
import './styles/destinations.css';
import './styles/tours.css';
import './styles/eventDetail.css';
import './styles/contacts.css';
import './styles/search.css';
import './styles/payment.css';
import './styles/dashboard.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
