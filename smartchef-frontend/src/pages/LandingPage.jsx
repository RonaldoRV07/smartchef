import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Facebook, ChevronsRight, Clock, Recycle, Lightbulb } from 'lucide-react';
import HeaderLanding from '../components/HeaderLanding';
import smartChefLogo from '../assets/SmartChefLogo.png';
import landingBackground from '../assets/Landing.png';
import '../styles/LandingPage.css';
import LoginModal from './Login';

const GoogleIcon = () => (
  <svg className="social-icon" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
);
const MicrosoftIcon = () => (
    <svg className="social-icon" viewBox="0 0 21 21"><path d="M1 1h9v9H1z" fill="#f25022"/><path d="M11 1h9v9h-9z" fill="#7fba00"/><path d="M1 11h9v9H1z" fill="#00a4ef"/><path d="M11 11h9v9h-9z" fill="#ffb900"/></svg>
);


const LandingPage = () => {
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
      <div className="landing-container">
        <HeaderLanding>
            <Link to="/">
                <img src={smartChefLogo} alt="SmartChef Logo" className="header-logo" />
            </Link>
        </HeaderLanding>

        <main className="landing-main">
          <section 
            className="hero-section" 
            style={{ backgroundImage: `url(${landingBackground})` }}
          >
            <h1>Bienvenido a SmartChef</h1>
            <p>
              Tu asistente de cocina que personaliza tus recetas a tu gusto. Descubre platos deliciosos y saludables,
              adaptados a tus preferencias y necesidades.
            </p>
            <div className="hero-buttons">
              <button className="btn btn-primary" onClick={() => navigate('/registro')}>
                Registrarse
              </button>
              <button className="btn btn-secondary" onClick={() => setLoginModalOpen(true)}>
                Iniciar Sesión
              </button>
            </div>
          </section>

          <h2 className="section-title">Descubre el poder de la IA en la Cocina</h2>

          <div className="features-grid">
            <div className="feature-item">
              <Clock size={48} color="#f39c12" />
              <h3>Ahorra Tiempo</h3>
              <p>Olvídate de buscar por horas. Dinos qué ingredientes tienes y nuestra IA te dará la receta ideal en un instante.</p>
            </div>
            <div className="feature-item">
              <Recycle size={48} color="#f39c12" />
              <h3>Reduce Desperdicios</h3>
              <p>Dale uso a esos ingredientes olvidados en tu despensa. Evita que la comida se malogre y aprovecha todo al máximo.</p>
            </div>
            <div className="feature-item">
              <Lightbulb size={48} color="#f39c12" />
              <h3>Descubre Nuevas Ideas</h3>
              <p>¿Cansado de cocinar siempre lo mismo? Inspírate con combinaciones creativas generadas a partir de los insumos que ya tienes en casa.</p>
            </div>
          </div>
          
          <section className="auth-wrapper">
            <div className="auth-section">
              <button className="auth-btn email">
                <Mail size={20} />
                <span>Acceder con Correo</span>
              </button>
              <button className="auth-btn facebook">
                <Facebook size={20} />
                <span>Acceder con Facebook</span>
              </button>
              <div className="separator">
                <span className="line"></span>
                <span>o</span>
                <span className="line"></span>
              </div>
              <div className="social-logins">
                <button className="auth-btn social">
                  <GoogleIcon />
                  <span>Google</span>
                </button>
                <button className="auth-btn social">
                  <MicrosoftIcon />
                  <span>Microsoft</span>
                </button>
              </div>
              <a href="#" className="guest-link">
                Acceder como invitado <ChevronsRight size={16} />
              </a>
            </div>
          </section>
        </main>
        
        <LoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setLoginModalOpen(false)} 
        />
      </div>
  );
};

export default LandingPage;