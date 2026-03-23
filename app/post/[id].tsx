// app/(tabs)/index.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, ActivityIndicator, Image, Alert, Modal, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, getDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth'; // ДОДАЛИ ІМПОРТ
import { useRouter } from 'expo-router';
import { auth, db } from '../../src/config/firebase';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Font from 'expo-font';
import { useTheme } from '../../src/context/ThemeContext'; 
import { useLanguage } from '../../src/context/LanguageContext'; 

const IMGBB_API_KEY = 'e00f45c46e8a7e24ca14bc341ebc02c1'; 

export default function FeedScreen() {
  const { theme } = useTheme(); 
  const { t, language } = useLanguage(); 
  
  const [posts, setPosts] = useState<any[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  
  const [currentUserName, setCurrentUserName] = useState('');
  const [currentUserPhoto, setCurrentUserPhoto] = useState<string | null>(null);
  
  // СТАН ДЛЯ ID КОРИСТУВАЧА
  const [userId, setUserId] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const router = useRouter();

  // 1. ЗАВАНТАЖЕННЯ ШРИФТІВ ТА ПОСТІВ
  useEffect(() => {
    async function prepare() {
      try {
        await Font.loadAsync({
          ...FontAwesome.font,
          'FontAwesome': 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/fonts/fontawesome-webfont.ttf',
        });
        setFontsLoaded(true);
      } catch (e) {
        setFontsLoaded(true);
      }
    }
    prepare();

    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribePosts = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribePosts();
  }, []);

  // 2. СЛУХАЄМО FIREBASE (ЧЕКАЄМО НА АВТОРИЗАЦІЮ)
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

  // 3. ПІДТЯГУЄМО ДАНІ КОРИСТУВАЧА, КОЛИ ВІН "ПРОКИНУВСЯ"
  useEffect(() => {
    if (!userId) return;

    // Використовуємо onSnapshot, щоб аватарка у стрічці теж миттєво оновлювалась, якщо її змінили в профілі
    const unsubscribeUser = onSnapshot(doc(db, 'users', userId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCurrentUserName(data.displayName || t('defaultUser'));
        setCurrentUserPhoto(data.photoURL || null);
      }
    });

    return () => unsubscribeUser();
  }, [userId, t]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0].base64) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64);
    }
  };

  const handleAddPost = async () => {
    if (newPostText.trim() === '' && !imageBase64) return;
    setIsPublishing(true);
    try {
      let finalImageUrl = null;
      if (imageBase64) {
        const formData = new FormData();
        formData.append('image', imageBase64);
        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: formData });
        const data = await response.json();
        if (data.success) finalImageUrl = data.data.url;
      }

      await addDoc(collection(db, 'posts'), {
        text: newPostText,
        imageUrl: finalImageUrl,
        authorName: currentUserName,
        authorPhotoUrl: currentUserPhoto,
        authorId: userId, // Використовуємо наш надійний userId
        likedBy: [],
        createdAt: serverTimestamp(),
      });
      setNewPostText(''); setImageUri(null); setImageBase64(null);
    } catch (e) { Alert.alert(t('error'), t('publishError')); }
    setIsPublishing(false);
  };

  const handleDeletePost = async (postId: string) => {
    const deleteAction = async () => {
      try {
        await deleteDoc(doc(db, 'posts', postId));
      } catch (error: any) {
        Alert.alert(t('dbError'), error.message);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${t('deletePostTitle')} ${t('deletePostConfirm')}`)) {
        deleteAction();
      }
    } else {
      Alert.alert(t('deletePostTitle'), t('deletePostConfirm'), [
        { text: t('cancel'), style: "cancel" },
        { text: t('delete'), style: "destructive", onPress: deleteAction }
      ]);
    }
  };

  const handleLike = async (postId: string, likedByArray: string[] = []) => {
    if (!userId) return;
    const postRef = doc(db, 'posts', postId);
    const hasLiked = likedByArray.includes(userId);
    await updateDoc(postRef, { likedBy: hasLiked ? arrayRemove(userId) : arrayUnion(userId) });
  };

  const renderHeader = useMemo(() => {
    return (
      <View>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textTitle }]}>{t('feedTitle')}</Text>
        </View>
        <View style={[styles.createPostContainer, { backgroundColor: theme.card }]}>
          <View style={styles.createPostInputRow}>
            {currentUserPhoto ? (
              <Image source={{ uri: currentUserPhoto }} style={styles.miniAvatar} />
            ) : (
              <FontAwesome name="user-circle-o" size={40} color={theme.icon} style={{ marginRight: 10 }} />
            )}
            <TextInput 
              style={[styles.input, { backgroundColor: theme.background, color: theme.text }]} 
              placeholder={t('whatsNew')} 
              placeholderTextColor={theme.icon}
              value={newPostText} 
              onChangeText={setNewPostText} 
              multiline 
            />
          </View>
          {imageUri && (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImageUri(null)}>
                <FontAwesome name="times-circle" size={24} color="red" />
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
              <FontAwesome name="image" size={20} color={theme.textTitle} />
              <Text style={[styles.photoBtnText, { color: theme.textTitle }]}>{t('photoBtn')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.postBtn} onPress={handleAddPost} disabled={isPublishing}>
              {isPublishing ? <ActivityIndicator color="white" /> : <Text style={styles.postBtnText}>{t('publishBtn')}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }, [newPostText, imageUri, currentUserPhoto, isPublishing, theme, language]);

  if (loading || !fontsLoaded) return <ActivityIndicator size="large" color="#1E90FF" style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.background }} />;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Modal visible={!!selectedImage} transparent={true} animationType="fade">
          <View style={styles.fullImageContainer}>
            <TouchableOpacity style={styles.closeFullImage} onPress={() => setSelectedImage(null)}>
              <FontAwesome name="times" size={30} color="white" />
            </TouchableOpacity>
            {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
          </View>
        </Modal>

        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          renderItem={({ item }) => {
            const isAuthor = userId && item.authorId === userId;
            const hasLiked = userId && item.likedBy?.includes(userId);
            
            let canEdit = false;
            if (isAuthor) {
              if (item.createdAt && item.createdAt.toDate) {
                const postDate = item.createdAt.toDate();
                const now = new Date();
                const diffMinutes = (now.getTime() - postDate.getTime()) / (1000 * 60);
                canEdit = diffMinutes <= 15;
              } else {
                canEdit = true; 
              }
            }
            
            return (
              <View style={[styles.postCard, { backgroundColor: theme.card }]}>
                <View style={styles.postHeader}>
                  <TouchableOpacity style={styles.authorRow} onPress={() => router.push(`/user/${item.authorId}` as any)}>
                    {item.authorPhotoUrl ? (
                      <Image source={{ uri: item.authorPhotoUrl }} style={styles.postAvatar} resizeMode="cover" />
                    ) : (
                      <FontAwesome name="user-circle-o" size={35} color={theme.icon} style={{ marginRight: 10 }} />
                    )}
                    <Text style={styles.author}>{item.authorName || t('defaultUser')}</Text>
                  </TouchableOpacity>

                  {isAuthor && (
                    <View style={styles.authorControls}>
                      {canEdit && (
                        <TouchableOpacity onPress={() => { setEditingPostId(item.id); setEditText(item.text); }} style={{ marginRight: 15 }}>
                          <FontAwesome name="pencil" size={18} color={theme.icon} />
                        </TouchableOpacity>
                      )}
                      
                      <TouchableOpacity onPress={() => handleDeletePost(item.id)}>
                        <FontAwesome name="trash" size={18} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {editingPostId === item.id ? (
                  <View style={styles.editRow}>
                    <TextInput 
                      style={[styles.editInput, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]} 
                      value={editText} 
                      onChangeText={setEditText} 
                      multiline 
                    />
                    <TouchableOpacity style={styles.saveBtn} onPress={async () => {
                        await updateDoc(doc(db, 'posts', item.id), { text: editText });
                        setEditingPostId(null);
                    }}><Text style={{ color: 'white', fontWeight: 'bold' }}>{t('saveBtn')}</Text></TouchableOpacity>
                  </View>
                ) : (
                  item.text ? <Text style={[styles.postText, { color: theme.text }]}>{item.text}</Text> : null
                )}

                {item.imageUrl && (
                  <TouchableOpacity onPress={() => setSelectedImage(item.imageUrl)}>
                    <Image source={{ uri: item.imageUrl }} style={styles.postImage} resizeMode="cover" />
                  </TouchableOpacity>
                )}

                <View style={[styles.postFooter, { borderTopColor: theme.border }]}>
                  <TouchableOpacity style={styles.likeBtn} onPress={() => handleLike(item.id, item.likedBy)}>
                    <FontAwesome name={hasLiked ? "heart" : "heart-o"} size={22} color={hasLiked ? "#FF3B30" : theme.icon} />
                    <Text style={[styles.likeText, { color: theme.textTitle }]}>{item.likedBy?.length || 0}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.commentBtn} onPress={() => router.push(`/post/${item.id}` as any)}>
                    <FontAwesome name="comment-o" size={21} color={theme.icon} />
                    <Text style={[styles.replyHint, { color: theme.textTitle }]}>{t('commentsBtn')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 15, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { marginTop: 20, marginBottom: 15 },
  title: { fontSize: 28, fontWeight: '900' },
  createPostContainer: { padding: 15, borderRadius: 15, marginBottom: 20, elevation: 3 },
  createPostInputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  miniAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10, backgroundColor: '#eee' },
  input: { flex: 1, padding: 12, borderRadius: 12, minHeight: 60 },
  imagePreviewContainer: { position: 'relative', marginBottom: 15 },
  imagePreview: { width: '100%', height: 200, borderRadius: 12 },
  removeImageBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'white', borderRadius: 20 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  photoBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent', padding: 10, borderRadius: 10 },
  photoBtnText: { fontWeight: 'bold', marginLeft: 8 },
  postBtn: { backgroundColor: '#1E90FF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  postBtnText: { color: 'white', fontWeight: 'bold' },
  postCard: { padding: 18, borderRadius: 16, marginBottom: 15, elevation: 2 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  authorControls: { flexDirection: 'row', alignItems: 'center' },
  postAvatar: { width: 35, height: 35, borderRadius: 18, marginRight: 10, backgroundColor: '#eee' },
  author: { fontWeight: 'bold', color: '#1E90FF', fontSize: 16 },
  postText: { fontSize: 16, marginBottom: 12 },
  editRow: { marginBottom: 10 },
  editInput: { padding: 10, borderRadius: 8, borderWidth: 1, marginBottom: 5 },
  saveBtn: { backgroundColor: '#1E90FF', padding: 8, borderRadius: 5, alignItems: 'center' },
  postImage: { width: '100%', height: 250, borderRadius: 12, marginBottom: 15 },
  postFooter: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 12 },
  likeBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 30 },
  likeText: { marginLeft: 8, fontWeight: 'bold' },
  commentBtn: { flexDirection: 'row', alignItems: 'center' },
  replyHint: { marginLeft: 8, fontWeight: '600' },
  fullImageContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '100%', height: '80%' },
  closeFullImage: { position: 'absolute', top: 50, right: 25, zIndex: 10 },
});