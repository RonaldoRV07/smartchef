import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { authService } from '../services/authService'; // Importar tu servicio de auth para el token
import '../styles/Notificaciones.css';

const NotificationsPopup = ({ isOpen }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
            markRead();
        }
    }, [isOpen]);

    const fetchNotifications = async () => {
        setLoading(true);
        const token = localStorage.getItem('authToken');
        if (!token) return;

        try {
            const response = await fetch('http://localhost:5000/api/notifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setNotifications(data.data);
            }
        } catch (error) {
            console.error("Error cargando notificaciones", error);
        } finally {
            setLoading(false);
        }
    };

    const markRead = async () => {
        const token = localStorage.getItem('authToken');
        try {
            await fetch('http://localhost:5000/api/notifications/read', {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (e) {}
    };

    const getNotificationText = (type) => {
        if (type === 'like') return 'le gustó tu publicación.';
        if (type === 'comment') return 'comentó en tu publicación.';
        return 'interactuó contigo.';
    };

    const timeAgo = (dateString) => {
        const now = new Date();
        const past = new Date(dateString);
        const diffInMinutes = Math.floor((now - past) / 60000);
        
        if (diffInMinutes < 1) return 'Justo ahora';
        if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `Hace ${diffInHours} h`;
        return past.toLocaleDateString();
    };

    if (!isOpen) return null;

    return (
        <div className="notifications-popup" onClick={(e) => e.stopPropagation()}>
            <div className="notifications-header">
                <h3>Notificaciones</h3>
            </div>
            
            <div className="notifications-list-container">
                {loading ? (
                    <p className="notif-loading">Cargando...</p>
                ) : (
                    <ul className="notifications-list">
                        {notifications.length > 0 ? (
                            notifications.map(notif => (
                                <li key={notif._id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
                                    <div className="notif-icon">
                                        {notif.type === 'like' ? <Heart size={16} fill="#e0245e" color="#e0245e"/> : <MessageCircle size={16} color="#4CAF50"/>}
                                    </div>
                                    <div className="notif-content">
                                        <p>
                                            <span className="notif-user">@{notif.sender?.username || 'Usuario'}</span>
                                            {' '}{getNotificationText(notif.type)}
                                        </p>
                                        <span className="notification-timestamp">{timeAgo(notif.createdAt)}</span>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <li className="no-notifications">No tienes notificaciones nuevas.</li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default NotificationsPopup;