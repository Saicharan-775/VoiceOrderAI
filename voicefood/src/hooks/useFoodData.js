import React, { useState, useEffect, useCallback } from 'react';
import useStore from '../store/useStore';

export const useFoodData = () => {
  const { 
    items, setItems, 
    categories, setCategories,
    loading, setLoading,
    error, setError
  } = useStore();

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/categories.php');
      const data = await response.json();
      setCategories(data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, [setCategories]);

  const fetchItems = useCallback(async (category = 'Seafood', query = '') => {
    setLoading(true);
    try {
      const url = query 
        ? `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`
        : `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`;
        
      const response = await fetch(url);
      const data = await response.json();
      
      if (!data.meals) {
         setItems([]);
         return;
      }

      const restaurants = ['Ocean Breeze', 'Spicy Garden', 'Pasta Palace', 'The Curry Pot', 'Gourmet Grill', 'Healthy Harv', 'Bistro Bliss', 'Sushiman'];
      const enrichItems = data.meals.map((meal) => {
        const idNum = parseInt(meal.idMeal);
        return {
          ...meal,
          price: (idNum % 600) + 180,
          rating: ((idNum % 12) / 10 + 3.8).toFixed(1),
          deliveryTime: (idNum % 25) + 15,
          restaurantName: restaurants[idNum % restaurants.length],
          distance: ((idNum % 45) / 10 + 0.5).toFixed(1) + ' km',
        };
      });
      setItems(enrichItems);
    } catch (err) {
      setError('Wait, we seem to be having trouble connecting. Check your internet connection?');
      console.error('Failed to fetch food items:', err);
    } finally {
      setLoading(false);
    }
  }, [setItems, setLoading, setError]);

  useEffect(() => {
    if (categories.length === 0) fetchCategories();
    if (items.length === 0) fetchItems();
  }, [categories.length, items.length, fetchCategories, fetchItems]);

  return { items, categories, loading, error, fetchItems };
};
