import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="Div__footer">
        <div className="Div__footer--left">
          <div className="footer-box-logo">
            <Link to={ROUTES.HOME} className="logo">
              Chepe Trips
            </Link>
          </div>
          <p className="Text__left">
            Discover the beauty of Costa Rica – where adventure meets paradise. 🌴
            <br />
            Your journey starts here! Taste of vibrant local culture, our paradise offers
            endless opportunities for discovery.
          </p>
          <div className="Div__iconos--left">
            <a
              href="https://www.paypal.com/cr/home"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="PayPal"
            >
              <i className="fa-brands fa-cc-paypal" aria-hidden="true" />
            </a>
            <a
              href="https://www.visa.co.cr/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visa"
            >
              <i className="fa-brands fa-cc-visa" aria-hidden="true" />
            </a>
            <a
              href="https://cam.mastercard.com/es-region-cam.html"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mastercard"
            >
              <i className="fa-brands fa-cc-mastercard" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="Div__footer--right">
          <div className="Div__footer--right--tel--correo">
            <a className="Telefono" href="tel:+50689171551">
              +(506) 8917-1551
            </a>
            <a className="Correo" href="mailto:chepetripscr@gmail.com">
              chepetripscr@gmail.com
            </a>
            <Link to={ROUTES.ADMIN_LOGIN} className="AdminPortal">
              Admin Portal
            </Link>
          </div>
          <p className="Direccion">Calle blancos, Goicoechea, San Jose, Costa Rica</p>
          <div className="Div__iconos--right">
            <a
              href="https://www.facebook.com/?locale=es_LA"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <i className="fa-brands fa-facebook" aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <i className="fa-brands fa-instagram" aria-hidden="true" />
            </a>
            <a
              href="https://www.youtube.com/?app=desktop&hl=es"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <i className="fa-brands fa-youtube" aria-hidden="true" />
            </a>
            <a
              href="https://x.com/?lang=es&mx=2"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X / Twitter"
            >
              <i className="fa-brands fa-twitter" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="FooterCopyright">
        <p>
          <span className="footer__span">Chepe Trips</span> ©. All rights reserved. 2024
        </p>
      </div>
    </footer>
  );
}
