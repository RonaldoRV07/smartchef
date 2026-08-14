import React, { useState, useEffect } from 'react';
import { Sparkles, AlertCircle, Bookmark, BookOpen, Lightbulb, ChefHat, List, ArrowRight, Trash2, X } from 'lucide-react';
import Header from '../components/Header';
import generadorBackground from '../assets/generador.png'; 
import '../styles/Generador.css'; 

const Generador = () => {
    const [ingredients, setIngredients] = useState('');
    const [generatedRecipe, setGeneratedRecipe] = useState(null); 
    const [savedRecipes, setSavedRecipes] = useState([]); 
    const [isLoading, setIsLoading] = useState(false); 
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const [viewingSavedRecipe, setViewingSavedRecipe] = useState(null);

    // --- 1. CARGAR RECETAS ---
    useEffect(() => {
        fetchSavedRecipes();
    }, []);

    const fetchSavedRecipes = async () => {
        const token = localStorage.getItem('authToken');
        if (!token) return;
        try {
            const response = await fetch('http://localhost:5000/api/recipes-ia/my-recipes', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setSavedRecipes(data.data);
            }
        } catch (err) {
            console.error("Error cargando recetas:", err);
        }
    };

    // --- 2. GENERAR CON IA ---
    const handleGenerate = async () => {
        setIsLoading(true);
        setGeneratedRecipe(null); 
        setError(null);

        const ingredientsArray = ingredients.split(',').map(ing => ing.trim()).filter(ing => ing !== '');

        if (ingredientsArray.length === 0) {
            setError("Por favor, ingresa al menos un ingrediente.");
            setIsLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('authToken');
            if (!token) throw new Error("No estás autenticado. Inicia sesión.");

            const response = await fetch('http://localhost:5000/api/ai/generate-recipe', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ ingredients: ingredientsArray })
            });

            if (!response.ok) throw new Error("Error al conectar con el servidor");

            const data = await response.json();
            if (data.success && data.recipe) {
                setGeneratedRecipe(data.recipe);
            } else {
                throw new Error(data.message || "No se pudo generar la receta.");
            }
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    // --- 3. GUARDAR RECETA ---
    const handleSaveRecipe = async () => {
        if (!generatedRecipe) return;
        setIsSaving(true);
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('http://localhost:5000/api/recipes-ia/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(generatedRecipe)
            });

            const data = await response.json();
            if (data.success) {
                alert("¡Receta guardada!"); 
                fetchSavedRecipes(); // Actualizar barra lateral
            }
        } catch (err) {
            console.error(err);
            alert("Error al guardar");
        } finally {
            setIsSaving(false);
        }
    };

    // --- 4. BORRAR RECETA GUARDADA ---
    const handleDeleteSavedRecipe = async (e, recipeId) => {
        e.stopPropagation();
        if (!window.confirm("¿Estás seguro de eliminar esta receta?")) return;

        const token = localStorage.getItem('authToken');
        try {
            const response = await fetch(`http://localhost:5000/api/recipes-ia/${recipeId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();
            if (data.success) {
                setSavedRecipes(prev => prev.filter(r => r._id !== recipeId));
                if(viewingSavedRecipe && viewingSavedRecipe._id === recipeId) {
                    setViewingSavedRecipe(null);
                }
            }
        } catch (error) {
            console.error("Error al borrar:", error);
        }
    };

    return (
        <div className="generator-page">
            <Header />

            <div className="generator-layout-container">
                
                {/* --- BARRA LATERAL IZQUIERDA --- */}
                <aside className="sidebar-left">
                    <div className="sidebar-header">
                        <BookOpen size={20} color="#e67e22" />
                        <h3>Mis Recetas</h3>
                    </div>
                    <div className="sidebar-scroll-area">
                        {savedRecipes.length === 0 ? (
                            <p className="empty-sidebar">Tus recetas guardadas aparecerán aquí.</p>
                        ) : (
                            <ul className="saved-list">
                                {savedRecipes.map(recipe => (
                                    <li 
                                        key={recipe._id} 
                                        className="saved-item" 
                                        onClick={() => setViewingSavedRecipe(recipe)} // Abre el modal flotante
                                    >
                                        <span className="saved-title">{recipe.nombre}</span>
                                        <button 
                                            className="delete-saved-btn" 
                                            onClick={(e) => handleDeleteSavedRecipe(e, recipe._id)}
                                            title="Eliminar receta"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </aside>

                {/* --- CONTENIDO PRINCIPAL --- */}
                <main className="main-content-area">
                    <section className="generator-hero" style={{ backgroundImage: `url(${generadorBackground})` }}>
                        <h1>Generador de recetas con IA</h1>
                        <p>Introduce los ingredientes que tienes disponibles y deja que SmartChef cree magia.</p>
                    </section>

                    <div className="content-wrapper">
                        {/* Input */}
                        <section className="generator-input-section card">
                            <h2>¿Qué ingredientes tienes?</h2>
                            <p className="instructions">Separa los ingredientes con comas (ej. pollo, arroz, tomate).</p>
                            <textarea
                                className="ingredients-input"
                                placeholder="carne, tomate, pescado, papa, fresa ..."
                                value={ingredients}
                                onChange={(e) => setIngredients(e.target.value)}
                            />
                            <button className="generate-button" onClick={handleGenerate} disabled={isLoading}>
                                <Sparkles size={18} />
                                {isLoading ? 'Generando...' : 'Generar Receta'}
                            </button>
                        </section>

                        {error && (
                            <div className="error-message card">
                                <AlertCircle size={20} color="#e74c3c" /> <p>{error}</p>
                            </div>
                        )}

                        {isLoading && (
                            <div className="loading-indicator card">
                                <p>🧠 SmartChef está pensando en la receta perfecta...</p>
                            </div>
                        )}

                        {/* --- RESULTADO GENERADO --- */}
                        {generatedRecipe && !isLoading && (
                            <section className="generated-recipe-section card">
                                <header className="recipe-header">
                                    <h2>✨ {generatedRecipe.nombre}</h2>
                                    <button 
                                        className="save-recipe-icon-btn" 
                                        onClick={handleSaveRecipe} 
                                        disabled={isSaving}
                                        title="Guardar en mis recetas"
                                    >
                                        <Bookmark size={28} /> 
                                    </button>
                                </header>
                                
                                <div className="generated-recipe-details">
                                    <p className="recipe-description">{generatedRecipe.descripcion}</p>
                                    
                                    <div className="recipe-columns">
                                        <div className="ingredients-col">
                                            <h4><List size={16}/> Ingredientes:</h4>
                                            <ul>
                                                {generatedRecipe.ingredientes.map((ing, index) => <li key={index}>{ing}</li>)}
                                            </ul>
                                        </div>
                                        <div className="instructions-col">
                                            <h4><ChefHat size={16}/> Instrucciones:</h4>
                                            {/* Usamos el estilo especial con fondo naranja */}
                                            <ol className="instructions-list-styled">
                                                {generatedRecipe.instrucciones.map((step, index) => (
                                                    <li key={index}>
                                                        <span className="step-number">{index + 1}</span>
                                                        <span className="step-text">{step}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* --- CONSEJOS --- */}
                        {!generatedRecipe && !isLoading && (
                            <section className="tips-section-free">
                                <h2 className="tips-title"><Lightbulb size={22} color="#FFB820"/> Consejos para mejores resultados</h2>
                                <div className="tips-grid-free">
                                    <div className="tip-card-free">
                                        <div className="tip-icon">1</div>
                                        <h3>Sé Específico</h3>
                                        <p>Indica si tienes "pechuga de pollo" o "muslo". La precisión ayuda al sabor.</p>
                                    </div>
                                    <div className="tip-card-free">
                                        <div className="tip-icon">2</div>
                                        <h3>Define el Estilo</h3>
                                        <p>Añade "estilo italiano" o "picante" al final de tus ingredientes.</p>
                                    </div>
                                    <div className="tip-card-free">
                                        <div className="tip-icon">3</div>
                                        <h3>Cantidades</h3>
                                        <p>Si tienes poco de algo, acláralo: "poquito culantro", "medio limón".</p>
                                    </div>
                                </div>
                            </section>
                        )}
                    </div>
                </main>
            </div>

            {/* --- MODAL PARA VER RECETA GUARDADA --- */}
            {viewingSavedRecipe && (
                <div className="modal-overlay" onClick={(e) => {if (e.target.className === 'modal-overlay') setViewingSavedRecipe(null);}}>
                    <div className="modal-container recipe-modal-container">
                        <header className="modal-header">
                            <h3>Receta Guardada</h3>
                            <button className="close-modal-btn" onClick={() => setViewingSavedRecipe(null)}><X size={24} /></button>
                        </header>
                        <div className="modal-body recipe-modal-body">
                            <h2 className="recipe-modal-title">{viewingSavedRecipe.nombre}</h2>
                            <p className="recipe-description">{viewingSavedRecipe.descripcion}</p>
                            
                            <div className="recipe-columns">
                                <div className="ingredients-col">
                                    <h4><List size={16}/> Ingredientes:</h4>
                                    <ul>
                                        {viewingSavedRecipe.ingredientes.map((ing, index) => <li key={index}>{ing}</li>)}
                                    </ul>
                                </div>
                                <div className="instructions-col">
                                    <h4><ChefHat size={16}/> Instrucciones:</h4>
                                    <ol className="instructions-list-styled">
                                        {viewingSavedRecipe.instrucciones.map((step, index) => (
                                            <li key={index}>
                                                <span className="step-number">{index + 1}</span>
                                                <span className="step-text">{step}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Generador;