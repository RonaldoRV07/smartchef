import React, { useState, useEffect } from 'react';
import { Shield, ShieldCheck } from 'lucide-react';
import { authService } from '../services/authService';
import '../styles/TwoFactorAuth.css';

const TwoFactorAuth = () => {
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        check2FAStatus();
    }, []);

    const check2FAStatus = async () => {
        setIsLoading(true);
        try {
            // Hacemos la llamada a la API directamente, asegurando que el token se envíe
            const response = await fetch('http://localhost:5000/api/users/profile', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${authService.getToken()}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success && data.data) {
                setIs2FAEnabled(data.data.twoFactorEnabled);
                setError(''); // Limpiamos cualquier error previo
            }
        } catch (error) {
            setError('Error al cargar el estado de 2FA.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle2FA = async () => {
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            // Llamamos al endpoint del backend que creamos para activar/desactivar
            const response = await fetch('http://localhost:5000/api/users/profile/toggle-2fa', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${authService.getToken()}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setIs2FAEnabled(data.twoFactorEnabled);
                setSuccess(data.message);
            } else {
                throw new Error(data.message || 'No se pudo cambiar el estado de 2FA.');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="two-factor-container">
                <div className="loading">Cargando...</div>
            </div>
        );
    }

    return (
        <div className="two-factor-container">
            <div className="two-factor-header">
                <div className="two-factor-icon">
                    {is2FAEnabled ? <ShieldCheck size={32} color="#27ae60" /> : <Shield size={32} color="#7f8c8d" />}
                </div>
                <div>
                    <h3>Autenticación por Email</h3>
                    <p className={`status ${is2FAEnabled ? 'enabled' : 'disabled'}`}>
                        {is2FAEnabled ? 'Habilitado' : 'Deshabilitado'}
                    </p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="two-factor-actions">
                {!is2FAEnabled ? (
                    <div>
                        <p className="description">
                            Añade una capa extra de seguridad a tu cuenta. Al iniciar sesión, te enviaremos un código único a tu correo electrónico.
                        </p>
                        <button
                            className="btn-primary"
                            onClick={handleToggle2FA}
                            disabled={isLoading}
                        >
                            Habilitar 2FA por Email
                        </button>
                    </div>
                ) : (
                    <div>
                        <p className="description">
                            Tu cuenta está protegida. Si desactivas esta opción, podrás iniciar sesión solo con tu contraseña.
                        </p>
                        <button
                            className="btn-danger"
                            onClick={handleToggle2FA}
                            disabled={isLoading}
                        >
                            Deshabilitar 2FA por Email
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TwoFactorAuth;