import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Registro from './pages/Registro';
import Home from './pages/Home';
import Recetas from './pages/Recetas';
import Planificador from './pages/Planificador';
import Comunidad from './pages/Comunidad';
import Perfil from './pages/Perfil';
import Generador from './pages/Generador'; // 1. Importa la nueva página
import RecipeDetail from './pages/RecetaDetalle';
import './index.css';

function App() {
  const googleClientId = "TU_ID_DE_CLIENTE_DE_GOOGLE.apps.googleusercontent.com";

  return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/inicio" element={<Home />} />
          <Route path="/recetas" element={<Recetas />} />
          <Route path="/planificador" element={<Planificador />} />
          <Route path="/comunidad" element={<Comunidad />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/recetas/:id" element={<RecipeDetail />} />
          
          {/* 2. Añade la nueva ruta para Generador IA */}
          <Route path="/generador-ia" element={<Generador />} />

        </Routes>
      </BrowserRouter>
  );
}

export default App;