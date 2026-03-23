// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext'; 
import { useLanguage } from '../../src/context/LanguageContext'; // 1. Підключаємо мову

export default function TabLayout() {
  const { theme, isDarkMode } = useTheme(); 
  const { t } = useLanguage(); // 2. Дістаємо функцію перекладу

  return (
    <Tabs screenOptions={{
      tabBarStyle: { 
        backgroundColor: theme.card, 
        borderTopWidth: 1, 
        borderTopColor: theme.border,
        height: 60, 
        paddingBottom: 10 
      },
      tabBarActiveTintColor: isDarkMode ? '#66B2FF' : '#0B3954', 
      tabBarInactiveTintColor: theme.icon,
      headerShown: false,
    }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: t('feedTitle'), // 3. Перекладаємо "Стрічка"
          tabBarIcon: ({ color }) => <FontAwesome name="home" size={26} color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: t('profileTitle'), // 4. Перекладаємо "Профіль"
          tabBarIcon: ({ color }) => <FontAwesome name="user" size={26} color={color} /> 
        }} 
      />
    </Tabs>
  );
}