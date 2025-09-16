// frontend/Components/Meals.jsx
import React, { useEffect, useState } from "react";
import MealItem from "./MealItem.jsx";
import "../styles/meals.css";

export default function Meals() {
  const [meals, setMeals] = useState([]);

  useEffect(() => {
    async function fetchMeals() {
      try {
        const response = await fetch("/meals");
        if (!response.ok) throw new Error("Failed to fetch meals");
        const data = await response.json();
        setMeals(data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchMeals();
  }, []);

  return (
    <section className="meals-section">
      <h2>Available Meals</h2>
      <div className="meals-grid">
        {meals.length > 0 ? (
          meals.map((meal) => (
            <MealItem
              key={meal.id}
              id={meal.id}
              name={meal.name}
              description={meal.description}
              price={meal.price}
              image={meal.image_url}
            />
          ))
        ) : (
          <p className="loading-text">Loading meals...</p>
        )}
      </div>
    </section>
  );
}
