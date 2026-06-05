import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { messageAPI } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';

export default function MessagesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [message, setMessage] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['messages'],
    queryFn: () => messageAPI.getAll().then(r => r.data),
    refetchInterval: 15000,
  });

  const sendMutation = useMutation({
    mutationFn: () => messageAPI.send({ content: message.trim() }),
    onSuccess: () => {
      setMessage('');
      qc.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: () => Alert.alert('Error', 'Failed to send message.'),
  });

  const messages: any[] = data?.messages || [];

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
      keyboardVerticalOffset={90}
    >
      <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.header}>
        <Text style={styles.headerTitle}>💬 Society Messages</Text>
        <Text style={styles.headerSub}>Community chat board</Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        {isLoading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" color={colors.primary} /></View>
        ) : messages.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No messages yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>Start the conversation!</Text>
          </View>
        ) : (
          messages.map((msg: any, i: number) => {
            const isMe = msg.sender_id === user?.id || msg.user_id === user?.id;
            return (
              <Animated.View
                key={msg.id}
                entering={FadeInDown.delay(i * 40).duration(300)}
                style={[styles.msgWrapper, isMe ? styles.msgRight : styles.msgLeft]}
              >
                {!isMe && (
                  <View style={styles.msgAvatar}>
                    <Text style={styles.msgAvatarText}>{(msg.sender_name || msg.first_name || 'U')[0].toUpperCase()}</Text>
                  </View>
                )}
                <View style={[
                  styles.msgBubble,
                  isMe
                    ? [styles.myBubble, { backgroundColor: colors.primary }]
                    : [styles.theirBubble, { backgroundColor: colors.card, borderColor: colors.cardBorder }]
                ]}>
                  {!isMe && (
                    <Text style={[styles.msgSender, { color: colors.primary }]}>
                      {msg.sender_name || `${msg.first_name || ''} ${msg.last_name || ''}`.trim()}
                    </Text>
                  )}
                  <Text style={[styles.msgText, { color: isMe ? '#fff' : colors.text }]}>{msg.content}</Text>
                  <Text style={[styles.msgTime, { color: isMe ? 'rgba(255,255,255,0.7)' : colors.textMuted }]}>
                    {formatTime(msg.created_at)}
                  </Text>
                </View>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* Input */}
      <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.cardBorder }]}>
        <TextInput
          style={[styles.textInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message..."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          onPress={() => {
            if (!message.trim()) return;
            sendMutation.mutate();
          }}
          disabled={!message.trim() || sendMutation.isPending}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={message.trim() ? ['#6366f1', '#4f46e5'] : ['#e2e8f0', '#e2e8f0']}
            style={styles.sendBtn}
          >
            {sendMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.sendBtnText}>➤</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginHorizontal: 16, marginTop: 16, marginBottom: 0, borderRadius: 20, padding: 20 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  scroll: { padding: 16, gap: 10, paddingBottom: 20 },
  loadingWrap: { padding: 40, alignItems: 'center' },
  emptyWrap: { padding: 60, alignItems: 'center', gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 13 },
  msgWrapper: { flexDirection: 'row', gap: 8, maxWidth: '85%' },
  msgLeft: { alignSelf: 'flex-start' },
  msgRight: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  msgAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  msgAvatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  msgBubble: { borderRadius: 18, padding: 12, gap: 4, maxWidth: '100%' },
  myBubble: { borderBottomRightRadius: 4 },
  theirBubble: { borderBottomLeftRadius: 4, borderWidth: 1 },
  msgSender: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  msgText: { fontSize: 14, lineHeight: 20 },
  msgTime: { fontSize: 10, alignSelf: 'flex-end' },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    padding: 12, borderTopWidth: 1,
  },
  textInput: {
    flex: 1, borderWidth: 1.5, borderRadius: 24,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontSize: 18, marginLeft: 2 },
});
