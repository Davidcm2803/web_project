import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { getLocalEvents } from '../../services/firebase/eventsService.js';
import { sanitizeUrl } from '../../utils/validators.js';
import { Modal } from '../common/Modal.jsx';

export function LocalEventsCalendar() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let active = true;
    getLocalEvents()
      .then((data) => {
        if (!active) return;
        const mapped = data.map((item) => ({
          id: item.id,
          title: item.titulo || 'Evento Local',
          start: item.fecha,
          extendedProps: {
            description: item.descripcion || '',
            location: item.ubicacion || '',
            locationUrl: item.ubicacionUrl || item.ubicacion || '',
          },
        }));
        setEvents(mapped);
      })
      .catch(() => {
        if (active) setEvents([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleEventClick = (info) => {
    const { title, extendedProps } = info.event;
    setSelectedEvent({
      title,
      description: extendedProps?.description || '',
      location: extendedProps?.location || '',
      locationUrl: sanitizeUrl(extendedProps?.locationUrl),
    });
  };

  return (
    <div className="calendar-section-wrapper">
      <div id="calendar">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          eventClick={handleEventClick}
          height="auto"
        />
      </div>

      <Modal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || ''}
      >
        {selectedEvent && (
          <div>
            <p>{selectedEvent.description}</p>
            {selectedEvent.locationUrl ? (
              <p className="event-modal-location">
                <a
                  href={selectedEvent.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <strong>Ubicación</strong>
                </a>
              </p>
            ) : selectedEvent.location ? (
              <p>
                <strong>Ubicación:</strong> {selectedEvent.location}
              </p>
            ) : null}
          </div>
        )}
      </Modal>
    </div>
  );
}
