import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
// Повертаємо стандартний getAuth замість складного initializeAuth
import { getAuth } from 'firebase/auth';
// ТУТ ВСТАВ СВОЇ ДАНІ З FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyCSE8C-mYIXNbJj-TDfMAxhBy6GTA81KmI",
  authDomain: "sociall-linc.firebaseapp.com",
  projectId: "sociall-linc",
  storageBucket: "sociall-linc.firebasestorage.app",
  messagingSenderId: "135087835198",
  appId: "1:135087835198:web:94d3350969daffe854e96f",
  measurementId: "G-0KQ22SWX2C"
};
const app = initializeApp(firebaseConfig);

// Експортуємо базу даних
export const db = getFirestore(app);

// Використовуємо стандартну функцію (вона сама розбереться, як зберігати вхід у браузері)
export const auth = getAuth(app);