// app/settings.tsx
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Switch, ScrollView } from 'react-native';
import { auth, db } from '../src/config/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext'; 
import { useLanguage } from '../src/context/LanguageContext'; // ПІДКЛЮЧАЄМО МОВУ

export default function SettingsScreen() {
  const [newName, setNewName] = useState('');
  const router = useRouter();
  
  const { isDarkMode, toggleTheme, theme } = useTheme();
  const { language, changeLanguage, t } = useLanguage(); // ДІСТАЄМО ФУНКЦІЇ МОВИ

  const handleUpdateName = async () => {
    if (newName.trim() === '') {
      Alert.alert(t('warning'), t('enterName'));
      return;
    }
    try {
      const user = auth.currentUser;
      if (user) {
        await updateDoc(doc(db, 'users', user.uid), { displayName: newName });
        Alert.alert(t('success'), t('nameChanged'));
        setNewName('');
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (error) {
      console.error(error);
    }
  };

  // Вікно вибору мови
  const handleLanguageChange = () => {
    const newLang = language === 'uk' ? 'en' : 'uk';
    changeLanguage(newLang);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <FontAwesome name="chevron-left" size={20} color={theme.textTitle} />
          {/* Використовуємо t() для перекладу */}
          <Text style={[styles.headerTitle, { color: theme.textTitle }]}>{t('settingsTitle')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.icon }]}>{t('profileSection')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, shadowColor: theme.textTitle }]}>
          <TextInput
            style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
            placeholder={t('changeNickname')}
            placeholderTextColor={theme.icon}
            value={newName}
            onChangeText={setNewName}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateName}>
            <Text style={styles.saveBtnText}>{t('updateBtn')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.icon }]}>{t('interfaceSection')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, shadowColor: theme.textTitle }]}>
          <View style={[styles.row, { borderBottomColor: theme.border }]}>
            <Text style={[styles.rowText, { color: theme.textTitle }]}>{t('darkTheme')}</Text>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              trackColor={{ false: "#D1D9E0", true: "#66B2FF" }}
              thumbColor={isDarkMode ? "#0B3954" : "#f4f3f4"}
            />
          </View>
          
          {/* Кнопка вибору мови */}
          <TouchableOpacity style={styles.row} onPress={handleLanguageChange}>
            <Text style={[styles.rowText, { color: theme.textTitle }]}>{t('appLanguage')}</Text>
            <Text style={[styles.valueText, { color: theme.icon }]}>
              {language === 'uk' ? 'Українська' : 'English'} <FontAwesome name="refresh" size={18} color={theme.icon} style={{ marginLeft: 5 }} />
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.icon }]}>{t('accountSection')}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <FontAwesome name="sign-out" size={20} color="white" />
          <Text style={styles.logoutText}>{t('logout')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.deleteBtn} onPress={() => Alert.alert("Dev", "In progress")}>
          <Text style={styles.deleteText}>{t('deleteAccount')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 50, borderBottomWidth: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '900', marginLeft: 15 },
  section: { padding: 20 },
  sectionLabel: { fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 10, marginLeft: 5 },
  card: { borderRadius: 15, padding: 15, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  input: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 10, fontSize: 16 },
  saveBtn: { backgroundColor: '#1E90FF', padding: 12, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  rowText: { fontSize: 16, fontWeight: '600' },
  valueText: { fontSize: 16 },
  logoutBtn: { backgroundColor: '#0B3954', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 12, marginTop: 10 },
  logoutText: { color: 'white', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
  deleteBtn: { marginTop: 20, alignItems: 'center' },
  deleteText: { color: '#FF3B30', fontWeight: '600' }
});