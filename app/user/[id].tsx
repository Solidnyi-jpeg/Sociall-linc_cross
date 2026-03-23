// app/user/[id].tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, Image, FlatList, TouchableOpacity, SafeAreaView, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext'; 
import { useLanguage } from '../../src/context/LanguageContext'; // ПІДКЛЮЧАЄМО МОВУ

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const { theme } = useTheme(); 
  const { t } = useLanguage(); // ДІСТАЄМО ФУНКЦІЮ ПЕРЕКЛАДУ
  
  const [userData, setUserData] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null); 

  useEffect(() => {
    if (!id) return;

    const fetchUser = async () => {
      const docSnap = await getDoc(doc(db, 'users', id as string));
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      }
      setLoading(false);
    };
    fetchUser();

    const q = query(collection(db, 'users', id as string, 'gallery'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGallery(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return unsubscribe;
  }, [id]);

  if (loading) {
    return <ActivityIndicator size="large" color="#1E90FF" style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.background }} />;
  }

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
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <FontAwesome name="chevron-left" size={20} color={theme.textTitle} />
            <Text style={[styles.headerTitle, { color: theme.textTitle }]}>{t('profileTitle')}</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={gallery}
          keyExtractor={(item) => item.id}
          numColumns={3}
          ListHeaderComponent={() => (
            <View style={[styles.infoCard, { backgroundColor: theme.card }]}>
              {userData?.photoURL ? (
                <Image source={{ uri: userData.photoURL }} style={[styles.avatar, { backgroundColor: theme.border }]} />
              ) : (
                <FontAwesome name="user-circle-o" size={100} color={theme.icon} />
              )}
              <Text style={[styles.name, { color: theme.textTitle }]}>{userData?.displayName || t('defaultUser')}</Text>
              <Text style={[styles.email, { color: theme.icon }]}>{userData?.email}</Text>
              
              {gallery.length > 0 && (
                <Text style={[styles.galleryTitle, { color: theme.textTitle }]}>{t('userGalleryTitle')}</Text>
              )}
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.galleryItemContainer}>
              <TouchableOpacity style={{ width: '100%', height: '100%' }} onPress={() => setSelectedImage(item.imageUrl)}>
                <Image source={{ uri: item.imageUrl }} style={[styles.galleryImage, { backgroundColor: theme.border }]} resizeMode="cover" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.icon }]}>{t('userEmptyGallery')}</Text>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { padding: 15, paddingTop: 20, borderBottomWidth: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginLeft: 15 },
  infoCard: { alignItems: 'center', paddingBottom: 25, paddingTop: 20, marginBottom: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 10 },
  email: { fontSize: 14 },
  galleryTitle: { alignSelf: 'flex-start', marginLeft: 20, marginTop: 20, fontSize: 16, fontWeight: 'bold' },
  galleryItemContainer: { flex: 1/3, aspectRatio: 1, padding: 2 },
  galleryImage: { width: '100%', height: '100%', borderRadius: 5 },
  emptyText: { textAlign: 'center', marginTop: 20, fontSize: 16 },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '100%', height: '80%' },
  closeModal: { position: 'absolute', top: 50, right: 25, zIndex: 10 }
});