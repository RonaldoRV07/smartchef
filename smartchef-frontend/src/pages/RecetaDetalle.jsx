import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Header from '../components/Header';
import '../styles/RecetaDetalle.css';
import Loader from '../components/Loader';

const RecipeDetail = () => {
  const { id } = useParams(); 
  const [recipe, setRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecipe = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        const res = await fetch(`http://localhost:5000/api/recipes/${id}`);
        if (!res.ok) throw new Error('Error al obtener la receta');
        const data = await res.json();
        setRecipe(data.data || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  if (isLoading) return <Loader />;
  if (error) return <p>Error: {error}</p>;
  if (!recipe) return null;

  return (
    <div className="recipe-detail-page">
      <Header />

      <main className="recipe-detail-content">
        <Link to="/recetas" className="back-button">
          <ChevronLeft /> Volver
        </Link>

        <div className="recipe-header">
          <img src={recipe.imageUrl} alt={recipe.title} className="recipe-detail-image" />
          <div className="recipe-detail-info">
            <h1>{recipe.title}</h1>
            <p>{recipe.description}</p>
            <p><strong>Tiempo:</strong> {recipe.prepTime} min</p>
            <p><strong>Dificultad:</strong> {recipe.difficulty}</p>
            <p><strong>Calorías:</strong> {recipe.calories} kcal</p>
            <p><strong>Categoría:</strong> {recipe.category}</p>
          </div>
        </div>

        <section className="recipe-section">
          <h2>Ingredientes</h2>
          <ul>
            {recipe.ingredients?.map((ing, i) => (
              <li key={i}>{ing.quantity} — {ing.name}</li>
            ))}
          </ul>
        </section>

        <section className="recipe-section">
          <h2>Instrucciones</h2>
          <ol>
            {recipe.instructions?.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
};

export default RecipeDetail;
