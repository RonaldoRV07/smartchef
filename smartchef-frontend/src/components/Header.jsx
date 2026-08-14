import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, User, LogOut } from 'lucide-react';
import smartChefLogo from '../assets/SmartChefLogo.png';
import '../styles/Header.css';
import NotificationsPopup from './Notificaciones.jsx';
import { authService } from '../services/authService.js';

const Header = () => {
    const [isNotificationsOpen, setNotificationsOpen] = useState(false);
    const [userName, setUserName] = useState('');

    // Obtener el nombre del usuario al cargar el componente
    useEffect(() => {
        const fetchUserName = () => {
            // Dependiendo de cómo manejes la autenticación, puedes obtener el nombre de:
            
            // 1. Desde localStorage
            const userData = localStorage.getItem('user');
            if (userData) {
                const user = JSON.parse(userData);
                setUserName(user.name || user.username || 'Usuario');
            }
            
            // 2. O desde tu authService si tiene un método para obtener el usuario
            // const currentUser = authService.getCurrentUser();
            // if (currentUser) {
            //     setUserName(currentUser.name || currentUser.username || 'Usuario');
            // }
            
            // 3. Si no hay usuario, dejar vacío o mostrar "Invitado"
            else {
                setUserName('Invitado');
            }
        };

        fetchUserName();
    }, []);

    const toggleNotifications = () => {
        setNotificationsOpen(!isNotificationsOpen);
    };

    const handleLogout = () => {
        const confirmLogout = window.confirm('¿Estás seguro de que quieres cerrar sesión?');
        if (confirmLogout) {
            authService.logout();
            setUserName(''); // Limpiar el nombre al hacer logout
        }
    };

    return (
        <div className="header-wrapper">
            <header className="main-header">
                {/* Logo */}
                <NavLink to="/inicio">
                    <img src={smartChefLogo} alt="SmartChef Logo" className="header-logo" />
                </NavLink>

                {/* Navegación Principal */}
                <nav className="main-nav">
                    <NavLink to="/inicio" className="nav-link">Inicio</NavLink>
                    <NavLink to="/recetas" className="nav-link">Recetas</NavLink>
                    <NavLink to="/planificador" className="nav-link">Planificador</NavLink>
                    <NavLink to="/generador-ia" className="nav-link">Generador IA</NavLink>
                    <NavLink to="/comunidad" className="nav-link">Comunidad</NavLink>
                </nav>
                
                <div className="header-actions">
                    <button
                        className={`icon-button ${isNotificationsOpen ? 'active' : ''}`}
                        aria-label="Notificaciones"
                        onClick={toggleNotifications}
                    >
                        <Bell />
                    </button>
                    
                    {/* Perfil de usuario con nombre */}
                    <NavLink to="/perfil" className="user-profile-link" aria-label="Perfil de usuario">
                        <User className="user-icon" />
                        <span className="user-name">{userName}</span>
                    </NavLink>
                    
                    <button
                        className="icon-button logout-button"
                        aria-label="Cerrar sesión"
                        onClick={handleLogout}
                        title="Cerrar sesión"
                    >
                        <LogOut />
                    </button>
                </div>
            </header>

            <NotificationsPopup
                isOpen={isNotificationsOpen}
                onClose={() => setNotificationsOpen(false)}
            />
        </div>
    );
};

export default Header;