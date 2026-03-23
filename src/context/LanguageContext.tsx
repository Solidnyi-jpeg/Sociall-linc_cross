// src/context/LanguageContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Наші словники
const translations: any = {
  uk: {
    settingsTitle: "Налаштування",
    profileSection: "Профіль",
    changeNickname: "Змінити нікнейм...",
    updateBtn: "Оновити",
    interfaceSection: "Інтерфейс",
    darkTheme: "Темна тема",
    appLanguage: "Мова додатку",
    accountSection: "Акаунт",
    logout: "Вийти з акаунта",
    deleteAccount: "Видалити акаунт назавжди",
    success: "Успіх",
    nameChanged: "Нікнейм змінено!",
    warning: "Увага",
    enterName: "Введіть новий нікнейм",
    cancel: "Скасувати",
    feedTitle: "Стрічка",
    whatsNew: "Що нового?",
    photoBtn: "Фото",
    publishBtn: "Опублікувати",
    defaultUser: "Користувач",
    saveBtn: "Зберегти",
    commentsBtn: "Коментарі",
    deletePostTitle: "Видалити?",
    deletePostConfirm: "Цей пост зникне назавжди",
    error: "Помилка",
    publishError: "Не вдалося опублікувати",
    dbError: "Помилка бази даних",
    delete: "Видалити",
    profileTitle: "Профіль",
    addPhoto: "Додати фото",
    emptyGallery: "Галерея порожня",
    deletePhotoTitle: "Видалити?",
    deletePhotoConfirm: "Це фото зникне назавжди",
    deleteError: "Помилка видалення",
    dbRefused: "База даних відмовила: ",
    commentsTitle: "Коментарі",
    postNotFound: "Пост не знайдено або його видалено.",
    goBack: "Повернутися",
    firstComment: "Будьте першим, хто залишить коментар!",
    writeComment: "Написати коментар...",
    deleteCommentTitle: "Видалити коментар?",
    deleteCommentConfirm: "Він зникне назавжди",
    addCommentError: "Не вдалося додати коментар",
    userGalleryTitle: "Галерея користувача",
    userEmptyGallery: "Цей користувач ще не додав фото",
    loginTitle: "Вхід",
    registerTitle: "Реєстрація",
    emailPlaceholder: "Електронна пошта",
    passwordPlaceholder: "Пароль",
    loginBtn: "Увійти",
    registerBtn: "Створити акаунт",
    noAccount: "Немає акаунта? Зареєструватися",
    hasAccount: "Вже є акаунт? Увійти",
    googleBtn: "Увійти через Google",
    mobileGoogleWarning: "Для мобільних додатків потрібне додаткове налаштування Google Auth. Використовуйте Web-версію для тестування.",
    authSuccess: "Ви успішно увійшли!",
    forgotPassword: "Забули пароль?",
    resetPasswordTitle: "Відновлення пароля",
    sendResetLink: "Надіслати посилання",
    backToLogin: "Повернутися до входу",
    resetEmailSent: "Посилання для відновлення надіслано на вашу пошту!",
    enterEmailForReset: "Введіть email для відновлення",
    verifyEmailSent: "Акаунт створено! Перевірте пошту для підтвердження.",
  },
  en: {
    settingsTitle: "Settings",
    profileSection: "Profile",
    changeNickname: "Change nickname...",
    updateBtn: "Update",
    interfaceSection: "Interface",
    darkTheme: "Dark Theme",
    appLanguage: "App Language",
    accountSection: "Account",
    logout: "Log Out",
    deleteAccount: "Delete Account Permanently",
    success: "Success",
    nameChanged: "Nickname changed!",
    warning: "Warning",
    enterName: "Enter new nickname",
    feedTitle: "Feed",
    whatsNew: "What's new?",
    photoBtn: "Photo",
    publishBtn: "Publish",
    defaultUser: "User",
    saveBtn: "Save",
    commentsBtn: "Comments",
    deletePostTitle: "Delete?",
    deletePostConfirm: "This post will be gone forever",
    error: "Error",
    publishError: "Failed to publish",
    dbError: "Database error",
    cancel: "Cancel",
    delete: "Delete",
    profileTitle: "Profile",
    addPhoto: "Add photo",
    emptyGallery: "Gallery is empty",
    deletePhotoTitle: "Delete?",
    deletePhotoConfirm: "This photo will be gone forever",
    deleteError: "Delete error",
    dbRefused: "Database refused: ",
    commentsTitle: "Comments",
    postNotFound: "Post not found or deleted.",
    goBack: "Go back",
    firstComment: "Be the first to comment!",
    writeComment: "Write a comment...",
    deleteCommentTitle: "Delete comment?",
    deleteCommentConfirm: "It will be gone forever",
    addCommentError: "Failed to add comment",
    userGalleryTitle: "User's Gallery",
    userEmptyGallery: "This user hasn't added any photos yet",
    loginTitle: "Login",
    registerTitle: "Register",
    emailPlaceholder: "Email",
    passwordPlaceholder: "Password",
    loginBtn: "Sign In",
    registerBtn: "Create Account",
    noAccount: "Don't have an account? Register",
    hasAccount: "Already have an account? Sign In",
    googleBtn: "Sign in with Google",
    mobileGoogleWarning: "Mobile apps require additional Google Auth setup. Use Web version for testing.",
    authSuccess: "Successfully logged in!",
    forgotPassword: "Forgot password?",
    resetPasswordTitle: "Reset Password",
    sendResetLink: "Send reset link",
    backToLogin: "Back to login",
    resetEmailSent: "Password reset link sent to your email!",
    enterEmailForReset: "Enter email to reset password",
    verifyEmailSent: "Account created! Please check your email to verify.",
  }
};

const LanguageContext = createContext<any>(null);

export const LanguageProvider = ({ children }: any) => {
  const [language, setLanguage] = useState('uk'); // Українська за замовчуванням

  // Завантажуємо збережену мову при старті
  useEffect(() => {
    AsyncStorage.getItem('appLang').then(savedLang => {
      if (savedLang) setLanguage(savedLang);
    });
  }, []);

  // Функція для зміни мови
  const changeLanguage = (lang: string) => {
    setLanguage(lang);
    AsyncStorage.setItem('appLang', lang);
  };

  // Головна функція перекладу (t - скорочено від translate)
  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);