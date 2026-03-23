// app/(tabs)/profile.tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Image, FlatList, Alert, SafeAreaView, Modal, Platform } from 'react-native';
import { auth, db } from '../../src/config/firebase';
import { onAuthStateChanged } from 'firebase/auth'; // ДОДАЛИ ЦЕЙ ІМПОРТ
import { doc, onSnapshot, updateDoc, collection, addDoc, serverTimestamp, query, orderBy, deleteDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons'; 
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../src/context/ThemeContext'; 
import { useLanguage } from '../../src/context/LanguageContext'; 

const IMGBB_API_KEY = 'e00f45c46e8a7e24ca14bc341ebc02c1'; 

export default function ProfileScreen() {
  const { theme } = useTheme(); 
  const { t } = useLanguage(); 

  const [userData, setUserData] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // ДОДАЛИ СТАН ДЛЯ ID КОРИСТУВАЧА
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();

  // 1. СЛУХАЄМО FIREBASE: Чекаємо, поки він знайде залогіненого юзера
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        setUserId(null);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  // 2. ЯК ТІЛЬКИ ЗНАЙШЛИ ID — ВАНТАЖИМО ДАНІ
  useEffect(() => {
    if (!userId) return; // Чекаємо...

    const unsubscribeUser = onSnapshot(doc(db, 'users', userId), (docSnap) => {
      if (docSnap.exists()) setUserData(docSnap.data());
    });
    
    const q = query(collection(db, 'users', userId, 'gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeGallery = onSnapshot(q, (snapshot) => {
      setGallery(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubscribeUser(); unsubscribeGallery(); };
  }, [userId]); // Цей useEffect запуститься знову, коли userId з'явиться

  const pickImage = async (type: 'avatar' | 'gallery') => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: type === 'avatar' ? [1,1] : [4,3], quality: 0.5, base64: true,
    });
    if (!result.canceled && result.assets[0].base64) {
      setUploading(true);
      const formData = new FormData();
      formData.append('image', result.assets[0].base64);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: formData });
      const d = await res.json();
      if (d.success && userId) {
        if (type === 'avatar') await updateDoc(doc(db, 'users', userId), { photoURL: d.data.url });
        else await addDoc(collection(db, 'users', userId, 'gallery'), { imageUrl: d.data.url, createdAt: serverTimestamp() });
      }
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    const deleteAction = async () => {
      try {
        if (userId) {
          await deleteDoc(doc(db, 'users', userId, 'gallery', photoId));
        }
      } catch (error: any) {
        Alert.alert(t('deleteError'), `${t('dbRefused')}${error.message}`);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${t('deletePhotoTitle')} ${t('deletePhotoConfirm')}`)) {
        deleteAction();
      }
    } else {
      Alert.alert(t('deletePhotoTitle'), t('deletePhotoConfirm'), [
        { text: t('cancel'), style: "cancel" },
        { text: t('delete'), style: "destructive", onPress: deleteAction }
      ]);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Modal visible={!!selectedImage} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeModal} onPress={() => setSelectedImage(null)}>
            <FontAwesome name="times" size={30} color="white" />
          </TouchableOpacity>
          {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
        </View>
      </Modal>

      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <Text style={[styles.headerTitle, { color: theme.textTitle }]}>{t('profileTitle')}</Text>
          <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings' as any)}>
            <FontAwesome name="cog" size={28} color={theme.textTitle} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={gallery}
          keyExtractor={(item) => item.id}
          numColumns={3}
          ListHeaderComponent={() => (
            <View style={[styles.infoCard, { backgroundColor: theme.card }]}>
              <TouchableOpacity onPress={() => pickImage('avatar')} disabled={uploading}>
                {userData?.photoURL ? (
                  <Image source={{ uri: userData.photoURL }} style={[styles.avatar, { backgroundColor: theme.border }]} />
                ) : (
                  <FontAwesome name="user-circle-o" size={100} color={theme.icon} />
                )}
                {uploading && <ActivityIndicator size="small" color="#1E90FF" style={styles.loadingIcon} />}
              </TouchableOpacity>
              <Text style={[styles.name, { color: theme.textTitle }]}>{userData?.displayName || t('defaultUser')}</Text>
              <Text style={[styles.email, { color: theme.icon }]}>{userData?.email}</Text>
              
              <TouchableOpacity style={styles.addPhotoBtn} onPress={() => pickImage('gallery')} disabled={uploading}>
                <FontAwesome name="image" size={20} color="white" />
                <Text style={styles.addPhotoText}>{t('addPhoto')}</Text>
              </TouchableOpacity>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.galleryItemContainer}>
              <TouchableOpacity style={{ width: '100%', height: '100%' }} onPress={() => setSelectedImage(item.imageUrl)}>
                <Image source={{ uri: item.imageUrl }} style={[styles.galleryImage, { backgroundColor: theme.border }]} resizeMode="cover" />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.deleteBadge} onPress={() => handleDeletePhoto(item.id)}>
                <FontAwesome name="trash" size={12} color="white" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.icon }]}>{t('emptyGallery')}</Text>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1 },
  headerTitle: { fontSize: 26, fontWeight: '900' },
  settingsBtn: { padding: 10 },
  infoCard: { alignItems: 'center', paddingBottom: 25, paddingTop: 10, marginBottom: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  loadingIcon: { position: 'absolute', top: 40, left: 40 },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 10 },
  email: { fontSize: 14 },
  addPhotoBtn: { backgroundColor: '#1E90FF', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 15, padding: 12, borderRadius: 10, width: '90%' }, 
  addPhotoText: { color: 'white', fontWeight: 'bold', marginLeft: 10 },
  galleryItemContainer: { flex: 1/3, aspectRatio: 1, padding: 2, position: 'relative' },
  galleryImage: { width: '100%', height: '100%', borderRadius: 5 },
  deleteBadge: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(255,59,48,0.9)', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '100%', height: '80%' },
  closeModal: { position: 'absolute', top: 50, right: 25, zIndex: 10 },
  emptyText: { textAlign: 'center', marginTop: 20, fontSize: 16 }
});