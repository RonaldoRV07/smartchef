import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Shield } from 'lucide-react';
import '../styles/Login.css';
import smartChefLogo from '../assets/SmartChefLogo.png';
import { authService } from '../services/authService';

// --- Iconos SVG ---
const GoogleIcon = () => (
    <svg className="social-icon" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
);
const MicrosoftIcon = () => (
    <svg className="social-icon" viewBox="0 0 21 21"><path d="M1 1h9v9H1z" fill="#f25022"/><path d="M11 1h9v9h-9z" fill="#7fba00"/><path d="M1 11h9v9H1z" fill="#00a4ef"/><path d="M11 11h9v9h-9z" fill="#ffb900"/></svg>
);
const FacebookIcon = () => (
    <svg className="social-icon" fill="#ffffff" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v7.024C18.343 21.128 22 16.991 22 12z"/></svg>
);

// Icono de ojo para mostrar/ocultar contraseña
const EyeIcon = ({ show }) => (
    <svg 
        className="eye-icon" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2"
    >
        {show ? (
            // Ojo tachado (cuando la contraseña es visible)
            <>
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            </>
        ) : (
            // Ojo normal (cuando la contraseña está oculta)
            <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </>
        )}
    </svg>
);

const Login = ({ isOpen, onClose }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [requires2FA, setRequires2FA] = useState(false);
    const [showPassword, setShowPassword] = useState(false); // Estado para mostrar/ocultar contraseña
    const navigate = useNavigate();

    if (!isOpen) {
        return null;
    }

    // Función para alternar visibilidad de contraseña
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            console.log('Enviando credenciales de login...', { email, password });
            
            // Llamamos directamente al endpoint de login
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            console.log('Respuesta del backend (login):', response);

            if (data.success && data.token) { // Login directo sin 2FA
                console.log('✅ Login exitoso:', data);
                authService.saveUserData(data.token, data.user);
                onClose();
                navigate('/inicio');
            } else if (data.requires2FA) { // Se requiere 2FA
                console.log('🔐 Se requiere 2FA');
                setRequires2FA(true);
                setError('');
            } else {
                setError(data.message || 'Credenciales inválidas');
            }

        } catch (error) {
            console.error('❌ Error conectando al backend:', error);
            setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.');
        } finally {
            setLoading(false);
        }
    };

    const handle2FASubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Llamamos al nuevo endpoint de verificación
            const response = await fetch('http://localhost:5000/api/auth/verify-2fa', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: twoFactorCode })
            });
            const data = await response.json();

            if (data.success && data.token) {
                console.log('✅ Login con 2FA exitoso:', data);

                // --- Guardar Token y Datos del Usuario ---
                authService.saveUserData(data.token, data.user);

                onClose();
                navigate('/inicio');
            } else {
                setError(data.message || 'Código 2FA inválido');
            }
        } catch (error) {
            console.error('❌ Error en verificación 2FA:', error);
            setError('Error al verificar el código 2FA');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        setRequires2FA(false);
        setTwoFactorCode('');
        setError('');
    };

    const handleCreateAccount = () => {
        onClose();
        navigate('/registro');
    };

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose} aria-label="Cerrar modal">
                    <X size={24} />
                </button>

                <img src={smartChefLogo} alt="SmartChef Logo" className="modal-logo" />
                
                {!requires2FA ? (
                    <>
                        <h2><b>¡Bienvenido!</b></h2>

                        {error && <div className="login-error-message">{error}</div>}

                        <form onSubmit={handleSubmit} className="login-form">
                            <div className="form-group">
                                <label htmlFor="email">Correo electrónico</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required 
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="password">Contraseña</label>
                                <div className="password-input-container">
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        id="password" 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required 
                                    />
                                    <button 
                                        type="button"
                                        className="password-toggle"
                                        onClick={togglePasswordVisibility}
                                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    >
                                        <EyeIcon show={showPassword} />
                                    </button>
                                </div>
                            </div>
                            <div className="form-options">
                                <div className="remember-me">
                                    <input type="checkbox" id="remember" />
                                    <label htmlFor="remember">Recordarme</label>
                                </div>
                                <a href="#">Olvidé mi contraseña</a>
                            </div>
                            <button 
                                type="submit" 
                                className="btn-modal btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                            </button>
                            <button 
                                type="button" 
                                className="btn-modal btn-secondary"
                                onClick={handleCreateAccount}
                            >
                                Crear una Cuenta
                            </button>
                        </form>

                        <div className="modal-separator">
                            <span>O ingresa con</span>
                        </div>

                        <div className="social-buttons">
                            <button className="social-btn"><GoogleIcon /> Google</button>
                            <button className="social-btn facebook"><FacebookIcon /> Facebook</button>
                            <button className="social-btn"><MicrosoftIcon /> Microsoft</button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="two-factor-header">
                            <Shield size={32} color="#3498db" />
                            <h2><b>Verificación en Dos Pasos</b></h2>
                        </div>
                        
                        <p className="two-factor-message">
                            Hemos enviado un código de 6 dígitos a tu correo. Por favor, ingrésalo para continuar.
                        </p>

                        {error && <div className="login-error-message">{error}</div>}

                        <form onSubmit={handle2FASubmit} className="login-form">
                            <div className="form-group">
                                <label htmlFor="twoFactorCode">Código de verificación</label>
                                <input 
                                    type="text" 
                                    id="twoFactorCode" 
                                    value={twoFactorCode}
                                    onChange={(e) => setTwoFactorCode(e.target.value)}
                                    placeholder="000000"
                                    maxLength={6}
                                    className="two-factor-input"
                                    required 
                                />
                            </div>
                            
                            <button 
                                type="submit" 
                                className="btn-modal btn-primary"
                                disabled={loading || twoFactorCode.length !== 6}
                            >
                                {loading ? 'Verificando...' : 'Verificar'}
                            </button>
                            
                            <button 
                                type="button" 
                                className="btn-modal btn-secondary"
                                onClick={handleBack}
                            >
                                Volver
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default Login;