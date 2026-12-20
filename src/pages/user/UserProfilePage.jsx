import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import {
  getOrCreateUserProfile,
  updateUserProfile,
} from '../../services/firebase/userService.js';
import {
  isPasswordProviderUser,
  reauthenticateCurrentUser,
  updateUserEmail,
  updateUserPassword,
  updateUserDisplayName,
} from '../../services/firebase/authService.js';
import { TRAVEL_MODES } from '../../constants/categories.js';
import { formatColonesInput } from '../../utils/formatters.js';
import { validateProfileForm } from '../../utils/validators.js';
import { showMemeAlert } from '../../utils/alerts.js';
import { Modal } from '../../components/common/Modal.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

export function UserProfilePage() {
  const { user } = useAuth();
  const canChangePassword = isPasswordProviderUser(user);

  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('Costa Rica, San José');
  const [travelMode, setTravelMode] = useState('1');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reauthModalOpen, setReauthModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [reauthError, setReauthError] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    setFullname(user.displayName || '');
    setEmail(user.email || '');

    getOrCreateUserProfile(user)
      .then((profile) => {
        if (!active || !profile) return;
        setPhone(profile.phone || '');
        setDestination(profile.destination || 'Costa Rica, San José');
        setTravelMode(profile.travelMode || '1');
        setBudget(profile.budget || '');
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const persistProfileUpdates = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (newPassword) {
        await updateUserPassword(newPassword);
      }
      if (email.trim() !== (user.email || '')) {
        await updateUserEmail(email);
      }
      if (fullname.trim() !== (user.displayName || '')) {
        await updateUserDisplayName(fullname);
      }

      await updateUserProfile(user.uid, {
        phone: phone.trim(),
        destination,
        travelMode,
        budget,
      });

      setNewPassword('');
      await showMemeAlert({
        text: 'Información guardada correctamente.',
        imageKey: 'SUCCESS',
        alt: 'the-success-kid.jpg',
      });
    } catch {
      await showMemeAlert({
        text: 'Hubo un error al guardar los datos.',
        imageKey: 'ERROR',
        alt: 'errorrrrrrrrrrrrrrrrrrrrr.jpeg',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!user) {
      await showMemeAlert({
        text: 'No estás autenticado. Inicia sesión primero.',
        imageKey: 'PLEASE_LOGIN',
      });
      return;
    }

    const validation = validateProfileForm({ fullname, email, phone, newPassword });
    if (!validation.isValid) {
      if (validation.errors.email) {
        await showMemeAlert({
          text: validation.errors.email,
          imageKey: 'WRONG_EMAIL',
          alt: 'wrong-email.jpg',
        });
      } else if (validation.errors.required) {
        await showMemeAlert({
          text: validation.errors.required,
          imageKey: 'NOTHING_HERE',
          alt: 'peroaqui-nohay-nada.jpg',
        });
      } else if (validation.errors.newPassword) {
        await showMemeAlert({
          text: validation.errors.newPassword,
          imageKey: 'SIX_CHARS',
          alt: '6characters-for-pass.jpg',
        });
      }
      return;
    }

    if (newPassword) {
      setCurrentPassword('');
      setReauthError('');
      setReauthModalOpen(true);
      return;
    }

    await persistProfileUpdates();
  };

  const handleConfirmPasswordChange = async (event) => {
    event.preventDefault();
    setReauthError('');

    if (!currentPassword) {
      setReauthError('Ingresa tu contraseña actual.');
      return;
    }

    try {
      await reauthenticateCurrentUser(currentPassword);
      setReauthModalOpen(false);
      await persistProfileUpdates();
    } catch {
      setReauthError(
        'Error al reautenticar. Verifica que tu contraseña actual sea correcta.'
      );
    }
  };

  if (loading) {
    return <LoadingSpinner label="Cargando perfil..." />;
  }

  return (
    <div className="panel-card">
      <h1>¡Bienvenido!</h1>
      <p>Completa tu perfil a continuación:</p>

      <form onSubmit={handleSave} noValidate style={{ marginTop: 20 }}>
        <section className="panel-form-section">
          <h2>Información Personal</h2>

          <div className="form-field">
            <label htmlFor="fullname">Nombre Completo</label>
            <input
              type="text"
              id="fullname"
              placeholder="Ingresa tu nombre completo"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="email">Correo Electrónico</label>
            <input
              type="email"
              id="email"
              placeholder="Ingresa tu correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              disabled={!canChangePassword}
              placeholder={
                canChangePassword
                  ? 'No modificar si no deseas cambiar la contraseña'
                  : 'Gestionada por Google Sign-In'
              }
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {!canChangePassword && (
              <span className="form-hint">
                Tu cuenta usa Google Sign-In; gestiona tu contraseña desde tu cuenta de Google.
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="phone">Número de Teléfono</label>
            <input
              type="tel"
              id="phone"
              placeholder="Ingresa tu número de teléfono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </section>

        <section className="panel-form-section">
          <h2>Preferencias de Viaje</h2>

          <div className="form-field">
            <label htmlFor="destination">Destino Preferido</label>
            <select
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="Costa Rica, San José">Costa Rica - San José</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="travelMode">Modo de Viaje</label>
            <select
              id="travelMode"
              value={travelMode}
              onChange={(e) => setTravelMode(e.target.value)}
            >
              {TRAVEL_MODES.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="budget">Presupuesto (Colones)</label>
            <input
              type="text"
              id="budget"
              placeholder="Ingresa tu presupuesto"
              value={budget}
              onChange={(e) => setBudget(formatColonesInput(e.target.value))}
            />
          </div>
        </section>

        <div className="panel-actions">
          <button
            type="submit"
            id="btnSave"
            className="btn-primary-panel"
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>

      <Modal
        isOpen={reauthModalOpen}
        onClose={() => setReauthModalOpen(false)}
        title="Confirmar cambio de contraseña"
      >
        <p style={{ marginBottom: 14 }}>
          Por seguridad, ingresa tu contraseña actual para confirmar el cambio.
        </p>
        <form onSubmit={handleConfirmPasswordChange}>
          <div className="form-field">
            <label htmlFor="current-password">Contraseña actual</label>
            <input
              type="password"
              id="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            {reauthError && <span className="form-error">{reauthError}</span>}
          </div>
          <div className="panel-actions">
            <button
              type="button"
              className="btn-secondary-panel"
              onClick={() => setReauthModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary-panel">
              Confirmar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
