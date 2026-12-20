import { useState } from 'react';
import { sendContactEmail } from '../services/emailService.js';
import { validateContactForm } from '../utils/validators.js';
import { showMemeAlert } from '../utils/alerts.js';

export function ContactsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateContactForm({ name, email, message });
    setErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    setSubmitting(true);
    try {
      await sendContactEmail({ name, email, message });
      setName('');
      setEmail('');
      setMessage('');
      await showMemeAlert({
        text: 'Message sent successfully!',
        imageKey: 'MESSAGE_SENT',
        alt: 'message-sent.jpg',
      });
    } catch {
      await showMemeAlert({
        text: 'Failed to send message. Please try again later.',
        imageKey: 'ERROR',
        alt: 'errorrrrrrrrrrrrrrrrrrrrr.jpeg',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="contact-page-section" aria-label="Contact us">
      <div className="information">
        <h1>Contact Us</h1>
        <p>
          Contact us to book your perfect journey to the place of your dream easily and
          quickly.
        </p>

        <div className="contact-block">
          <p>
            <i className="fa fa-envelope" aria-hidden="true" /> Send a message
          </p>
          <p className="information-highlight">Contact our support team</p>
        </div>

        <div className="contact-block">
          <p>
            <i className="fa fa-phone" aria-hidden="true" /> You can contact our support
            service by phone 24/7
          </p>
          <h4 className="information-phone">800 123-45-678</h4>
        </div>

        <div className="contact-block">
          <p>
            <i className="fa fa-location-dot" aria-hidden="true" /> You can also consult
            our office.
          </p>
          <p className="information-highlight">Ulacit Barrio Amon</p>
        </div>
      </div>

      <div className="contacts">
        <h1>Write Us</h1>
        <form className="contactForm" id="contactForm" onSubmit={handleSubmit} noValidate>
          <div className="formGroup">
            <label htmlFor="contact-name">Name:</label>
            <input
              type="text"
              id="contact-name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            {errors.name && (
              <span className="form-error" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="formGroup">
            <label htmlFor="contact-email">Email:</label>
            <input
              type="email"
              id="contact-email"
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errors.email && (
              <span className="form-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="formGroup">
            <label htmlFor="contact-message">Message:</label>
            <textarea
              id="contact-message"
              placeholder="How can we help you?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            {errors.message && (
              <span className="form-error" role="alert">
                {errors.message}
              </span>
            )}
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  );
}
