// src/context/ThemeContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Наші палітри кольорів
export const lightTheme = {
  background: '#E8EEF2', // Фон додатку
  card: '#FFFFFF',       // Фон постів
  text: '#2C3E50',       // Звичайний текст
  textTitle: '#0B3954',  // Заголовки
  border: '#D1D9E0',     // Лінії
  icon: '#88A0B9'        // Неактивні іконки
};

export const darkTheme = {
  background: '#121212', 
  card: '#1E1E1E',       
  text: '#E0E0E0',       
  textTitle: '#FFFFFF',  
  border: '#333333',     
  icon: '#A0A0A0'        
};

const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children }: any) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Завантажуємо збережену тему при старті
  useEffect(() => {
    AsyncStorage.getItem('appTheme').then(savedTheme => {
      if (savedTheme === 'dark') setIsDarkMode(true);
    });
  }, []);

  // Функція перемикання
  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      AsyncStorage.setItem('appTheme', newMode ? 'dark' : 'light');
      return newMode;
    });
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);