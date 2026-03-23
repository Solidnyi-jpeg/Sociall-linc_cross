// app/login.tsx
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'; 
import { auth, db } from '../src/config/firebase'; 
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext'; 
import { useLanguage } from '../src/context/LanguageContext'; 

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { theme, isDarkMode, toggleTheme } = useTheme(); 
  const { t, language, changeLanguage } = useLanguage();

  const validateForm = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Alert.alert(t('error'), language === 'uk' ? "Введіть коректну пошту" : "Enter a valid email");
      return false;
    }
    // Перевірка довжини пароля актуальна переважно для реєстрації
    if (!isLogin && password.length < 8) {
      Alert.alert(t('error'), language === 'uk' ? "Пароль має бути не менше 8 символів" : "Password must be at least 8 chars");
      return false;
    }
    return true;
  };

  const handleAuth = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        router.replace('/(tabs)');
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          displayName: user.email?.split('@')[0] || t('defaultUser'), 
          createdAt: serverTimestamp(),
        });
        await sendEmailVerification(user);
        Alert.alert(t('success'), t('verifyEmailSent'));
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      let errorMessage = error.message;
      if (error.code === 'auth/invalid-credential') {
        errorMessage = language === 'uk' ? "Невірний email або пароль" : "Invalid email or password";
      }
      Alert.alert(t('error'), errorMessage);
    }
    setLoading(false);
  };

  const handleGoogleAuth = async () => {
    if (Platform.OS === 'web') {
      try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (!docSnap.exists()) {
          await setDoc(userDocRef, {
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0],
            photoURL: user.photoURL,
            createdAt: serverTimestamp(),
          });
        }
        router.replace('/(tabs)');
      } catch (error: any) {
        if (error.code !== 'auth/popup-closed-by-user') Alert.alert(t('error'), error.message);
      }
    }
  };

  const toggleLang = () => {
    const nextLang = language === 'uk' ? 'en' : 'uk';
    changeLanguage(nextLang);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <View style={[styles.card, { backgroundColor: theme.card, shadowColor: theme.textTitle }]}>
          
          <Text style={[styles.title, { color: theme.textTitle }]}>
            {isResettingPassword ? t('resetPasswordTitle') : (isLogin ? t('loginTitle') : t('registerTitle'))}
          </Text>
          
          <TextInput
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
            placeholder={!isLogin ? "example@mail.com" : t('emailPlaceholder')} // Приклад тільки при реєстрації (або за бажанням)
            placeholderTextColor={theme.icon}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          {!isResettingPassword && (
            <View>
              <TextInput
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text, marginBottom: !isLogin ? 5 : 12 }]}
                // Динамічний placeholder: при реєстрації додаємо підказку про 8 символів
                placeholder={isLogin ? t('passwordPlaceholder') : t('passwordPlaceholder') + " (min 8)"}
                placeholderTextColor={theme.icon}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              
            </View>
          )}

          <TouchableOpacity 
            style={[styles.mainButton, loading && { opacity: 0.7 }]} 
            onPress={isResettingPassword ? () => {} : handleAuth}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.mainButtonText}>{isLogin ? t('loginBtn') : t('registerBtn')}</Text>}
          </TouchableOpacity>

          {!isResettingPassword && isLogin && (
            <TouchableOpacity onPress={() => setIsResettingPassword(true)} style={styles.textLink}>
              <Text style={{ color: theme.icon }}>{t('forgotPassword')}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
            <Text style={[styles.dividerText, { color: theme.icon }]}>OR</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          </View>

          <TouchableOpacity style={[styles.googleButton, { borderColor: theme.border }]} onPress={handleGoogleAuth}>
            <FontAwesome name="google" size={20} color="#DB4437" style={{ marginRight: 10 }} />
            <Text style={[styles.googleButtonText, { color: theme.text }]}>{t('googleBtn')}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setIsResettingPassword(false); }} style={styles.switchButton}>
            <Text style={styles.switchText}>{isLogin ? t('noAccount') : t('hasAccount')}</Text>
          </TouchableOpacity>

          <View style={[styles.bottomControls, { borderTopColor: theme.border }]}>
            <TouchableOpacity style={styles.controlItem} onPress={toggleTheme}>
              <FontAwesome 
                name="circle" 
                size={24} 
                color={isDarkMode ? "#FFFFFF" : "#0B3954"} 
              />
            </TouchableOpacity>

            <View style={[styles.verticalDivider, { backgroundColor: theme.border }]} />

            <TouchableOpacity style={styles.controlItem} onPress={toggleLang}>
              <Text style={[styles.langText, { color: theme.textTitle }]}>
                {language === 'uk' ? 'UA' : 'EN'}
              </Text>
            </TouchableOpacity>
          </View>
          
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 400, padding: 30, borderRadius: 24, elevation: 8, shadowOpacity: 0.15, shadowRadius: 15 },
  title: { fontSize: 26, fontWeight: '900', marginBottom: 25, textAlign: 'center' },
  input: { borderWidth: 1, padding: 14, borderRadius: 12, fontSize: 16 },
  hintText: { fontSize: 11, marginLeft: 5, marginBottom: 12 }, // Стиль для підказки
  mainButton: { backgroundColor: '#1E90FF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  mainButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  textLink: { marginTop: 15, alignItems: 'center' },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: 10, fontSize: 12, fontWeight: 'bold' },
  googleButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, borderWidth: 1 },
  googleButtonText: { fontWeight: 'bold', fontSize: 16 },
  switchButton: { marginTop: 20, alignItems: 'center' },
  switchText: { color: '#1E90FF', fontWeight: '600', fontSize: 14 },
  bottomControls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 25, paddingTop: 15, borderTopWidth: 1 },
  controlItem: { paddingHorizontal: 20, height: 40, justifyContent: 'center', alignItems: 'center' },
  verticalDivider: { width: 1, height: 20 },
  langText: { fontSize: 16, fontWeight: '900' }
});