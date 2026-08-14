import React, { useState, useEffect } from 'react';
import { Upload, Camera, Save, X } from 'lucide-react'; 
import Header from '../components/Header';
import TwoFactorAuth from '../components/TwoFactorAuth';
import { authService } from '../services/authService';
import '../styles/Perfil.css';

const Perfil = () => {
    const [profileData, setProfileData] = useState({
        nombres: '',
        apellidos: '',
        correo: '',
        nombreUsuario: '',
        gustos: '',
        restricciones: '',
        alergias: '',
        experiencia: 'basico'
    });

    const [originalData, setOriginalData] = useState({});
    const [profileImage, setProfileImage] = useState(null); // Archivo de imagen nuevo
    const [imagePreview, setImagePreview] = useState('https://via.placeholder.com/100/CCCCCC/FFFFFF?text=Foto');
    const [hasChanges, setHasChanges] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // --- CARGAR DATOS ---
    useEffect(() => {
        const fetchUserProfile = async () => {
            setIsLoading(true);
            try {
                const token = authService.getToken();
                if (!token) {
                    setIsLoading(false);
                    return;
                }

                const response = await fetch('http://localhost:5000/api/users/profile', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                const data = await response.json();

                if (data.success && data.data) {
                    const user = data.data;
                    
                    const userProfile = {
                        nombres: user.nombres || user.name || '',
                        apellidos: user.apellidos || user.lastName || '',
                        correo: user.email || user.correo || '',
                        nombreUsuario: user.username || user.nombreUsuario || '',
                        gustos: user.gustos || '',
                        restricciones: user.restricciones || '',
                        alergias: user.alergias || '',
                        experiencia: user.experiencia || 'basico'
                    };

                    setProfileData(userProfile);
                    setOriginalData(userProfile);

                    if (user.profileImage) {
                        setImagePreview(user.profileImage);
                    }
                }
            } catch (error) {
                console.error('Error cargando perfil:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserProfile();
    }, []);

    // --- DETECTAR CAMBIOS ---
    useEffect(() => {
        const hasDataChanged = JSON.stringify(profileData) !== JSON.stringify(originalData);
        const hasImageChanged = profileImage !== null;
        setHasChanges(hasDataChanged || hasImageChanged);
    }, [profileData, originalData, profileImage]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handleRadioChange = (e) => {
        setProfileData(prev => ({ ...prev, experiencia: e.target.value }));
    };

    // --- VALIDACIÓN Y CARGA DE IMAGEN ---
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // 1. Validar tipo
            if (!file.type.startsWith('image/')) {
                alert('Por favor, selecciona un archivo de imagen válido.');
                return;
            }
            // 2. Validar tamaño (ej. 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen debe ser menor a 5MB.');
                return;
            }

            // 3. Validar Dimensiones y Aspecto (400x400, 1:1)
            const img = new Image();
            img.src = URL.createObjectURL(file);
            
            img.onload = () => {
                const width = img.width;
                const height = img.height;

                // Liberar memoria
                URL.revokeObjectURL(img.src);

                if (width < 400 || height < 400) {
                    alert(`La imagen es muy pequeña (${width}x${height}). Debe ser de al menos 400x400 píxeles.`);
                    return;
                }

                // Margen de error pequeño para el ratio 1:1 (opcional, por si acaso)
                const ratio = width / height;
                if (ratio < 0.9 || ratio > 1.1) {
                    alert(`La imagen debe ser cuadrada (Relación de aspecto 1:1).\nTu imagen es de: ${width}x${height}.`);
                    return;
                }

                // Si pasa todas las validaciones:
                setProfileImage(file);
                const reader = new FileReader();
                reader.onloadend = () => setImagePreview(reader.result);
                reader.readAsDataURL(file);
            };
        }
    };

    // --- GUARDAR PERFIL (CON FORMDATA) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!hasChanges) return;

        try {
            setIsSaving(true);
            const token = authService.getToken();
            
            // Usamos FormData para enviar texto + archivo
            const formData = new FormData();
            
            // Añadir campos de texto
            Object.keys(profileData).forEach(key => {
                formData.append(key, profileData[key]);
            });

            // Añadir imagen si existe una nueva
            if (profileImage) {
                formData.append('profileImage', profileImage);
            }

            const response = await fetch('http://localhost:5000/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                    // NO agregar 'Content-Type': 'application/json'
                    // El navegador lo detecta automáticamente como multipart/form-data
                },
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error al actualizar');
            }

            const result = await response.json();
            
            // Actualizar estados
            setOriginalData(profileData);
            setProfileImage(null);
            setHasChanges(false);
            
            // Actualizar imagen en preview con la URL que devuelve el backend
            if (result.profileImage) {
                setImagePreview(result.profileImage);
            }

            // Actualizar localStorage
            const currentUser = authService.getUser();
            const updatedLocalStorage = { 
                ...currentUser, 
                ...profileData,
                name: profileData.nombres,
                lastName: profileData.apellidos,
                username: profileData.nombreUsuario,
                profileImage: result.profileImage // Guardar nueva URL
            };
            
            localStorage.setItem('user', JSON.stringify(updatedLocalStorage));
            
            alert('Perfil actualizado correctamente');
            
        } catch (error) {
            console.error('Error guardando:', error);
            alert('Error al guardar cambios: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setProfileData(originalData);
        setProfileImage(null);
        setHasChanges(false);
        const currentUser = authService.getUser();
        setImagePreview(currentUser?.profileImage || 'https://via.placeholder.com/100/CCCCCC/FFFFFF?text=Foto');
    };

    if (isLoading) {
        return (
            <div className="profile-page">
                <Header />
                <div className="loading-container"><p>Cargando datos...</p></div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <Header /> 
            <main className="profile-content">
                <section className="profile-hero">
                    <h1>Mi Perfil de SmartChef</h1>
                    <p>Completa tu información personal</p>
                </section>

                <form onSubmit={handleSubmit} className="profile-form card">
                    {hasChanges && (
                        <div className="changes-indicator"><span>Tienes cambios sin guardar</span></div>
                    )}

                    <section className="form-section">
                        <h2>Datos personales</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="nombres">Nombres</label>
                                <input type="text" id="nombres" name="nombres" value={profileData.nombres} onChange={handleChange} placeholder="Tus nombres" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="apellidos">Apellidos</label>
                                <input type="text" id="apellidos" name="apellidos" value={profileData.apellidos} onChange={handleChange} placeholder="Tus apellidos" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="correo">Correo Electrónico</label>
                                <input type="email" id="correo" name="correo" value={profileData.correo} onChange={handleChange} disabled style={{backgroundColor: '#f0f0f0', cursor: 'not-allowed'}} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="nombreUsuario">Nombre de Usuario</label>
                                <input type="text" id="nombreUsuario" name="nombreUsuario" value={profileData.nombreUsuario} onChange={handleChange} />
                            </div>
                        </div>
                    </section>

                    {/* --- FOTO DE PERFIL --- */}
                    <section className="form-section">
                        <h2>Foto de Perfil</h2>
                        <p style={{fontSize: '0.85rem', color: '#888', marginBottom: '15px'}}>Mínimo 400x400 píxeles, formato cuadrado (1:1).</p>
                        <div className="profile-photo-area">
                            <div className="profile-pic-container">
                                <img src={imagePreview} alt="Perfil" className="profile-pic-preview" />
                                <div className="profile-pic-overlay"><Camera size={24} /></div>
                            </div>
                            <input type="file" id="profilePicInput" style={{ display: 'none' }} accept="image/*" onChange={handleImageChange} /> 
                            <label htmlFor="profilePicInput" className="change-pic-button">
                                <Upload size={18} /> {imagePreview.includes('placeholder') ? 'Subir' : 'Cambiar'}
                            </label>
                            {profileImage && <span className="file-name">{profileImage.name}</span>}
                        </div>
                    </section>

                    {/* --- RESTO DEL FORMULARIO (IGUAL QUE ANTES) --- */}
                    <section className="form-section">
                        <h2>Preferencias Culinarias</h2>
                        <div className="form-grid preferences-grid">
                            <div className="form-group span-two">
                                <label htmlFor="gustos">Gustos</label>
                                <textarea id="gustos" name="gustos" placeholder="Comida casera, italiana..." value={profileData.gustos} onChange={handleChange} rows="3"></textarea>
                            </div>
                            <div className="form-group">
                                <label htmlFor="restricciones">Restricciones</label>
                                <textarea id="restricciones" name="restricciones" placeholder="Vegetariano..." value={profileData.restricciones} onChange={handleChange} rows="3"></textarea>
                            </div>
                            <div className="form-group">
                                <label htmlFor="alergias">Alergias</label>
                                <textarea id="alergias" name="alergias" placeholder="Nueces, gluten..." value={profileData.alergias} onChange={handleChange} rows="3"></textarea>
                            </div>
                        </div>
                    </section>

                    <section className="form-section">
                        <h2>Nivel de Experiencia</h2>
                        <div className="experience-options">
                            {['basico', 'intermedio', 'avanzado'].map((level) => (
                                <label key={level} className={`experience-label ${profileData.experiencia === level ? 'active' : ''}`}>
                                    <input type="radio" name="experiencia" value={level} checked={profileData.experiencia === level} onChange={handleRadioChange} />
                                    <div className="experience-content">
                                        <span className="experience-title">{level.charAt(0).toUpperCase() + level.slice(1)}</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </section>
                    
                    <div className="form-actions">
                        <button type="submit" className="save-profile-button" disabled={!hasChanges || isSaving}>
                            <Save size={18} /> {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                        <button type="button" className="cancel-button" onClick={handleCancel} disabled={!hasChanges || isSaving}>
                            <X size={18} /> Cancelar
                        </button>
                    </div>
                </form>

                <section className="security-section card">
                    <h2>Seguridad</h2>
                    <TwoFactorAuth />
                </section>
            </main>
        </div>
    );
};

export default Perfil;