import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HeaderLanding from '../components/HeaderLanding';
import '../styles/Registro.css';
import smartChefLogo from '../assets/SmartChefLogo.png';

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

const Registro = () => {
    const [formData, setFormData] = useState({
        name: '',
        lastName: '', // NUEVO CAMPO: Apellido
        username: '',
        email: '',
        password: '',
        terms: false
    });
    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        feedback: '',
        color: '#e74c3c',
        message: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    // Función para calcular la fortaleza de la contraseña
    const calculatePasswordStrength = (password) => {
        let score = 0;
        const feedback = [];
        
        // Longitud mínima
        if (password.length >= 8) score += 1;
        else feedback.push('Mínimo 8 caracteres');
        
        // Mayúscula
        if (/[A-Z]/.test(password)) score += 1;
        else feedback.push('Una mayúscula');
        
        // Minúscula
        if (/[a-z]/.test(password)) score += 1;
        else feedback.push('Una minúscula');
        
        // Número
        if (/[0-9]/.test(password)) score += 1;
        else feedback.push('Un número');
        
        // Carácter especial
        if (/[@$!%*?&]/.test(password)) score += 1;
        else feedback.push('Un carácter especial (@$!%*?&)');
        
        // Longitud extra
        if (password.length >= 12) score += 1;
        
        // Determinar color y mensaje
        let color, message;
        switch (score) {
            case 0:
            case 1:
                color = '#e74c3c';
                message = 'Muy débil';
                break;
            case 2:
                color = '#e67e22';
                message = 'Débil';
                break;
            case 3:
                color = '#f1c40f';
                message = 'Regular';
                break;
            case 4:
                color = '#2ecc71';
                message = 'Buena';
                break;
            case 5:
            case 6:
                color = '#27ae60';
                message = 'Muy fuerte';
                break;
            default:
                color = '#e74c3c';
                message = 'Muy débil';
        }
        
        return {
            score: (score / 6) * 100,
            feedback: feedback.length > 0 ? `Falta: ${feedback.join(', ')}` : '¡Contraseña segura!',
            color,
            message
        };
    };

    useEffect(() => {
        if (formData.password) {
            const strength = calculatePasswordStrength(formData.password);
            setPasswordStrength(strength);
        } else {
            setPasswordStrength({
                score: 0,
                feedback: '',
                color: '#e74c3c',
                message: ''
            });
        }
    }, [formData.password]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        if (passwordStrength.score < 60) {
            alert('Por favor, mejora la fortaleza de tu contraseña antes de registrarte.');
            setIsLoading(false);
            return;
        }
        
        try {
            console.log('Enviando datos al backend...', formData);
            
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.name,
                    lastName: formData.lastName, // ENVIAR APELLIDO AL BACKEND
                    username: formData.username,
                    email: formData.email,
                    password: formData.password
                }),
            });

            const data = await response.json();
            console.log('Respuesta del backend:', data);

            if (data.success) {
                alert('¡Registro exitoso!');
                // Guardar token y datos del usuario en localStorage
                if (data.token) {
                    localStorage.setItem('token', data.token);
                    // Guardar todos los datos incluyendo el apellido
                    localStorage.setItem('user', JSON.stringify({
                        ...data.user,
                        nombres: formData.name,     // Para compatibilidad con perfil
                        apellidos: formData.lastName // Para compatibilidad con perfil
                    }));
                }
                navigate('/inicio');
            } else {
                alert('Error: ' + data.message);
            }

        } catch (error) {
            console.error('Error conectando al backend:', error);
            alert('No se pudo conectar con el servidor');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="register-page">
            <HeaderLanding>
                <Link to="/">
                    <img src={smartChefLogo} alt="SmartChef Logo" className="header-logo" />
                </Link>
            </HeaderLanding>

            <main className="register-container">
                <h1>Únete a la Comunidad <br /> de Smartchef!</h1>
                <form onSubmit={handleSubmit} className="register-form">
                    {/* Campo de Nombre */}
                    <input 
                        type="text" 
                        name="name" 
                        placeholder="Nombre" 
                        value={formData.name} 
                        onChange={handleChange} 
                        required 
                        maxLength="50"
                    />
                    
                    {/* NUEVO CAMPO: Apellido */}
                    <input 
                        type="text" 
                        name="lastName" 
                        placeholder="Apellido" 
                        value={formData.lastName} 
                        onChange={handleChange} 
                        required 
                        maxLength="50"
                    />
                    
                    <input 
                        type="text" 
                        name="username" 
                        placeholder="Nombre de Usuario" 
                        value={formData.username} 
                        onChange={handleChange} 
                        required 
                        maxLength="50"
                    />
                    <input 
                        type="email" 
                        name="email" 
                        placeholder="Correo electrónico" 
                        value={formData.email} 
                        onChange={handleChange} 
                        required 
                    />
                    
                    {/* Campo de contraseña con ojito y indicador de fortaleza */}
                    <div className="password-field">
                        <div className="password-input-container">
                            <input 
                                type={showPassword ? "text" : "password"} 
                                name="password" 
                                placeholder="Contraseña" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                                minLength="8"
                                maxLength="20"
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
                        
                        {/* Barra de fortaleza de contraseña */}
                        {formData.password && (
                            <div className="password-strength">
                                <div className="strength-bar">
                                    <div 
                                        className="strength-progress"
                                        style={{
                                            width: `${passwordStrength.score}%`,
                                            backgroundColor: passwordStrength.color
                                        }}
                                    ></div>
                                </div>
                                <div className="strength-info">
                                    <span 
                                        className="strength-text"
                                        style={{ color: passwordStrength.color }}
                                    >
                                        {passwordStrength.message}
                                    </span>
                                    {passwordStrength.feedback && (
                                        <span className="strength-feedback">
                                            {passwordStrength.feedback}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="terms-group">
                        <input 
                            type="checkbox" 
                            id="terms" 
                            name="terms" 
                            checked={formData.terms} 
                            onChange={handleChange} 
                            required 
                        />
                        <label htmlFor="terms">Acepto los <a href="#">Términos y Condiciones</a></label>
                    </div>
                    
                    <button 
                        type="submit" 
                        className="btn-register"
                        disabled={passwordStrength.score < 60 || isLoading || !formData.terms}
                    >
                        {isLoading ? 'Registrando...' : 'Crear Cuenta'}
                    </button>
                </form>

                <div className="register-separator">
                    <span>O regístrate con</span>
                </div>
                <div className="social-buttons">
                    <button type="button" className="social-btn">
                        <GoogleIcon /> Google
                    </button>
                    <button type="button" className="social-btn facebook">
                        <FacebookIcon /> Facebook
                    </button>
                    <button type="button" className="social-btn">
                        <MicrosoftIcon /> Microsoft
                    </button>
                </div>
                <p className="login-link">
                    ¿Ya tienes una cuenta? <Link to="/">Inicia Sesión</Link>
                </p>
            </main>
        </div>
    );
};

export default Registro;