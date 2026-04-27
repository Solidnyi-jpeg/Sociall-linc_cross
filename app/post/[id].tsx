// app/post/[id].tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Image, FlatList, Alert, SafeAreaView, KeyboardAvoidingView, Platform, Modal, Keyboard } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth'; 
import { auth, db } from '../../src/config/firebase';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext'; 
import { useLanguage } from '../../src/context/LanguageContext'; 

export default function PostScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const { theme } = useTheme(); 
  const { t } = useLanguage(); 

  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  
  // ОДРАЗУ беремо ID, якщо він є (це фіксить проблему неробочої кнопки)
  const [userId, setUserId] = useState<string | null>(auth.currentUser?.uid || null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // 1. ПІДТРИМУЄМО АКТУАЛЬНИЙ СТАН АВТОРИЗАЦІЇ
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUserId(user ? user.uid : null);
    });
    return () => unsubscribeAuth();
  }, []);

  // 2. ЗАВАНТАЖУЄМО ПОСТ ТА КОМЕНТАРІ
  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      const docSnap = await getDoc(doc(db, 'posts', id as string));
      if (docSnap.exists()) {
        setPost({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };
    fetchPost();

    const q = query(collection(db, 'posts', id as string, 'comments'), orderBy('createdAt', 'asc'));
    const unsubscribeComments = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribeComments();
  }, [id]);

  const handleAddComment = async () => {
    // Якщо поле порожнє або немає юзера - нічого не робимо
    if (newComment.trim() === '' || !userId) return; 
    
    setIsSending(true);

    try {
      const userSnap = await getDoc(doc(db, 'users', userId));
      let authorName = auth.currentUser?.email?.split('@')[0] || t('defaultUser');
      let authorPhotoUrl = null;

      if (userSnap.exists()) {
        authorName = userSnap.data().displayName || authorName;
        authorPhotoUrl = userSnap.data().photoURL || null;
      }

      await addDoc(collection(db, 'posts', id as string, 'comments'), {
        text: newComment,
        authorName,
        authorPhotoUrl,
        authorId: userId,
        createdAt: serverTimestamp(),
      });

      setNewComment('');
      Keyboard.dismiss(); // Ховаємо клавіатуру після відправки
    } catch (error) {
      Alert.alert(t('error'), t('addCommentError'));
    }
    setIsSending(false);
  };

  const handleDeleteComment = (commentId: string) => {
    const deleteAction = async () => {
      try {
        await deleteDoc(doc(db, 'posts', id as string, 'comments', commentId));
      } catch (error: any) {
        Alert.alert(t('deleteError'), `${t('dbRefused')}${error.message}`);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${t('deleteCommentTitle')} ${t('deleteCommentConfirm')}`)) {
        deleteAction();
      }
    } else {
      Alert.alert(t('deleteCommentTitle'), t('deleteCommentConfirm'), [
        { text: t('cancel'), style: "cancel" },
        { text: t('delete'), style: "destructive", onPress: deleteAction }
      ]);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#1E90FF" style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.background }} />;
  }

  if (!post) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.textTitle }]}>{t('postNotFound')}</Text>
        <TouchableOpacity style={styles.backBtnFallback} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>{t('goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.keyboardAvoidingView}
      >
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
              <Text style={[styles.headerTitle, { color: theme.textTitle }]}>{t('commentsTitle')}</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={comments}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={() => (
              <View style={[styles.originalPostCard, { backgroundColor: theme.card }]}>
                <View style={styles.postHeaderRow}>
                  <TouchableOpacity style={styles.authorRow} onPress={() => router.push(`/user/${post.authorId}` as any)}>
                    {post.authorPhotoUrl ? (
                      <Image source={{ uri: post.authorPhotoUrl }} style={styles.postAvatar} />
                    ) : (
                      <FontAwesome name="user-circle-o" size={35} color={theme.icon} style={{ marginRight: 10 }} />
                    )}
                    <Text style={styles.author}>{post.authorName || t('defaultUser')}</Text>
                  </TouchableOpacity>
                </View>

                {post.text ? <Text style={[styles.postText, { color: theme.text }]}>{post.text}</Text> : null}
                
                {post.imageUrl && (
                  <TouchableOpacity onPress={() => setSelectedImage(post.imageUrl)}>
                    <Image source={{ uri: post.imageUrl }} style={styles.postImage} resizeMode="cover" />
                  </TouchableOpacity>
                )}
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
                <Text style={[styles.commentsCountTitle, { color: theme.textTitle }]}>
                  {t('commentsTitle')} ({comments.length})
                </Text>
              </View>
            )}
            renderItem={({ item }) => {
              const isMyComment = userId && item.authorId === userId;
              return (
                <View style={[styles.commentCard, { backgroundColor: theme.card }]}>
                  {item.authorPhotoUrl ? (
                    <Image source={{ uri: item.authorPhotoUrl }} style={styles.commentAvatar} />
                  ) : (
                    <FontAwesome name="user-circle-o" size={30} color={theme.icon} style={{ marginRight: 10 }} />
                  )}
                  <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                      <Text style={[styles.commentAuthor, { color: theme.textTitle }]}>{item.authorName}</Text>
                      {isMyComment && (
                        <TouchableOpacity onPress={() => handleDeleteComment(item.id)}>
                          <FontAwesome name="trash" size={14} color="#FF3B30" />
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text style={[styles.commentText, { color: theme.text }]}>{item.text}</Text>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.icon }]}>{t('firstComment')}</Text>}
          />

          <View style={[styles.inputContainer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text }]}
              placeholder={t('writeComment')}
              placeholderTextColor={theme.icon}
              value={newComment}
              onChangeText={setNewComment}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendBtn, (!newComment.trim() || !userId) && { backgroundColor: theme.border }]} 
              onPress={handleAddComment} 
              disabled={isSending || !newComment.trim() || !userId}
            >
              {isSending ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <FontAwesome name="paper-plane" size={18} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  keyboardAvoidingView: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { padding: 15, paddingTop: 20, borderBottomWidth: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
  listContent: { padding: 15, paddingBottom: 20 },
  originalPostCard: { padding: 18, borderRadius: 16, marginBottom: 20, elevation: 2 },
  postHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  postAvatar: { width: 35, height: 35, borderRadius: 18, marginRight: 10, backgroundColor: '#eee' },
  author: { fontWeight: 'bold', color: '#1E90FF', fontSize: 16 },
  postText: { fontSize: 16, marginBottom: 15 },
  postImage: { width: '100%', height: 250, borderRadius: 12, marginBottom: 15, backgroundColor: '#eee' },
  divider: { height: 1, marginVertical: 10 },
  commentsCountTitle: { fontSize: 16, fontWeight: 'bold', marginTop: 5 },
  commentCard: { flexDirection: 'row', marginBottom: 15, padding: 12, borderRadius: 12 },
  commentAvatar: { width: 30, height: 30, borderRadius: 15, marginRight: 10, backgroundColor: '#eee' },
  commentContent: { flex: 1 },
  commentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  commentAuthor: { fontWeight: 'bold', fontSize: 14 },
  commentText: { fontSize: 15 },
  emptyText: { textAlign: 'center', marginTop: 10 },
  inputContainer: { flexDirection: 'row', padding: 10, borderTopWidth: 1, alignItems: 'center' },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 10, minHeight: 40, maxHeight: 100, borderWidth: 1 },
  sendBtn: { backgroundColor: '#1E90FF', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '100%', height: '80%' },
  closeModal: { position: 'absolute', top: 50, right: 25, zIndex: 10 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, marginBottom: 15 },
  backBtnFallback: { backgroundColor: '#1E90FF', padding: 10, borderRadius: 8 },
  backBtnText: { color: 'white', fontWeight: 'bold' }
});