import React, { useState, useEffect, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, User, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import Header from '../components/Header';
import '../styles/Recetas.css';
import AnuncioLeft from '../assets/Anuncio3.jpg'; 
import AnuncioRight from '../assets/Anuncio4.jpg';

const Recetas = () => {
    const [recipes, setRecipes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    
    const [searchTerm, setSearchTerm] = useState('');
    
    const [filters, setFilters] = useState({
        category: '',
        maxTime: '',
        difficulty: '',
        maxCalories: ''
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [resultsCount, setResultsCount] = useState(0);

    const fetchRecipes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        
        const params = new URLSearchParams();

        if (searchTerm.trim()) params.append('search', searchTerm.trim());
        if (filters.category) params.append('category', filters.category);
        if (filters.maxTime) params.append('maxTime', filters.maxTime);
        if (filters.difficulty) params.append('difficulty', filters.difficulty);
        if (filters.maxCalories) params.append('maxCalories', filters.maxCalories);
        
        params.append('page', currentPage);
        params.append('limit', 10);

        const isSearchingOrFiltering = searchTerm.trim() || filters.category || filters.maxTime || filters.difficulty || filters.maxCalories;
        const endpoint = isSearchingOrFiltering ? '/search' : '/'; 
        const url = `http://localhost:5000/api/recipes${endpoint}?${params.toString()}`;

        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                if(response.status === 404) throw new Error('Ruta no encontrada (404). Verifica el backend.');
                throw new Error('Error al cargar las recetas');
            }
            
            const data = await response.json();
            
            let recipesData = [];
            let count = 0;
            let pages = 1;

            if (data.success) {
                if (data.data && Array.isArray(data.data)) {
                    recipesData = data.data;
                    count = data.count || data.data.length;
                    pages = data.totalPages || 1;
                }
            }

            setRecipes(recipesData);
            setTotalPages(pages);
            setResultsCount(count);

        } catch (err) {
            console.error('❌ Error fetching recipes:', err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, filters, currentPage]);

    useEffect(() => {
        fetchRecipes();
    }, [fetchRecipes]);

    const handleSearch = () => { setCurrentPage(1); fetchRecipes(); };
    
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setFilters({ category: '', maxTime: '', difficulty: '', maxCalories: '' });
        setCurrentPage(1);
    };

    const handleKeyPress = (e) => { if (e.key === 'Enter') handleSearch(); };

    return (
        <div className="recipes-page">
            <Header />

            <div className="recipes-content">
                
                {/* --- ANUNCIO IZQUIERDO --- */}
                <aside className="ad-sidebar left-ad">
                    <div className="ad-container">
                        <img src={AnuncioLeft} alt="Publicidad Chef" />
                    </div>
                </aside>

                {/* --- CONTENIDO CENTRAL --- */}
                <div className="recipes-center-column">
                    <section className="search-section">
                        <div className="search-container">
                            <input
                                type="search"
                                placeholder="Busca por nombre, categoría o descripción..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={handleKeyPress}
                                className="search-input"
                            />
                            <button className="search-button" onClick={handleSearch} disabled={isLoading}>
                                {isLoading ? '...' : <Search size={24} />}
                            </button>
                        </div>
                    </section>

                    <section className="filters-section">
                        <div className="filter-group">
                            <label htmlFor="category">Categoría</label>
                            <select id="category" name="category" value={filters.category} onChange={handleFilterChange}>
                                <option value="">Todas</option>
                                <option value="Entrada">Entrada</option>
                                <option value="Plato Principal">Plato Principal</option>
                                <option value="Sopa">Sopa</option>
                                <option value="Postres">Postres</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="difficulty">Dificultad</label>
                            <select id="difficulty" name="difficulty" value={filters.difficulty} onChange={handleFilterChange}>
                                <option value="">Todas</option>
                                <option value="Fácil">Fácil</option>
                                <option value="Media">Media</option>
                                <option value="Alta">Alta</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="maxTime">Tiempo (máx.)</label>
                            <select id="maxTime" name="maxTime" value={filters.maxTime} onChange={handleFilterChange}>
                                <option value="">Cualquiera</option>
                                <option value="30">30 min</option>
                                <option value="60">1 hora</option>
                                <option value="120">2 horas</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="maxCalories">Calorías (máx.)</label>
                            <select id="maxCalories" name="maxCalories" value={filters.maxCalories} onChange={handleFilterChange}>
                                <option value="">Cualquiera</option>
                                <option value="300">300 kcal</option>
                                <option value="500">500 kcal</option>
                                <option value="800">800 kcal</option>
                            </select>
                        </div>
                        <button className="filter-button clear" onClick={clearFilters}>Limpiar</button>
                    </section>

                    <section className="results-section">
                        <p className="results-count">
                            <strong>{resultsCount}</strong> Recetas encontradas
                        </p>

                        {isLoading && <p>Cargando recetas...</p>}
                        {error && <p className="error-message">{error}</p>}
                        
                        {!isLoading && !error && (
                            <ul className="recipe-list">
                                {recipes.length > 0 ? (
                                    recipes.map(recipe => (
                                        <li key={recipe._id} className="recipe-card">
                                            <NavLink to={`/recetas/${recipe._id}`} className="recipe-link">
                                                <img 
                                                    src={recipe.imageUrl || 'https://via.placeholder.com/218x146/f39c12/ffffff?text=Receta'} 
                                                    alt={recipe.title} 
                                                    className="recipe-image" 
                                                />
                                                <div className="recipe-info">
                                                    <h2 className="recipe-title">{recipe.title}</h2>
                                                    <p className="recipe-description">{recipe.description}</p>
                                                    <p className="recipe-meta">
                                                        {recipe.prepTime} min - {recipe.difficulty} - {recipe.calories} kcal
                                                    </p>
                                                </div>
                                            </NavLink>
                                        </li>
                                    ))
                                ) : (
                                    <p>No se encontraron recetas que coincidan con tu búsqueda.</p>
                                )}
                            </ul>
                        )}
                    </section>

                    {recipes.length > 0 && (
                        <nav className="pagination-nav" aria-label="Paginación de recetas">
                            <button className="pagination-button" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>
                                <ChevronLeft />
                            </button>
                            <span>Página {currentPage} de {totalPages}</span>
                            <button className="pagination-button" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>
                                <ChevronRight />
                            </button>
                        </nav>
                    )}
                </div>

                {/* --- ANUNCIO DERECHO --- */}
                <aside className="ad-sidebar right-ad">
                    <div className="ad-container">
                        <img src={AnuncioRight} alt="Publicidad Instantánea" />
                    </div>
                </aside>

            </div>
        </div>
    );
};

export default Recetas;