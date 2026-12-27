import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { messageAPI } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { Colors } from '../../constants/Colors';
import { PageHeader, EmptyState } from '../../components/EditorialUI';
import { MessageCircle, Send } from 'lucide-react-native';

export default function MessagesScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme];
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [message, setMessage] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['messages'],
    queryFn: () => messageAPI.getAll().then((r) => r.data),
    refetchInterval: 15000,
  });

  const sendMutation = useMutation({
    mutationFn: () => messageAPI.send({ content: message.trim() }),
    onSuccess: () => {
      setMessage('');
      Haptics.selectionAsync();
      qc.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: () => Alert.alert('Error', 'Failed to send message.'),
  });

  const messages: any[] = data?.messages || [];

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      <PageHeader
        showBack
        eyebrow="COMMUNITY"
        title="Society Messages"
        subtitle="Community chat board"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scroll}
      >
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title="No messages yet"
            subtitle="Start a conversation with your society community."
          />
        ) : (
          messages.map((msg: any, i: number) => {
            const isMe = msg.sender_id === user?.id || msg.user_id === user?.id;
            return (
              <Animated.View
                key={msg.id}
                entering={FadeInDown.delay(i * 30).duration(300)}
                style={[styles.msgWrapper, isMe ? styles.msgRight : styles.msgLeft]}
              >
                {!isMe && (
                  <View style={[styles.msgAvatar, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[styles.msgAvatarText, { color: colors.primary }]}>
                      {(msg.sender_name || msg.first_name || 'U')[0].toUpperCase()}
                    </Text>
                  </View>
                )}
                <View
                  style={[
                    styles.msgBubble,
                    isMe
                      ? [styles.myBubble, { backgroundColor: colors.text }]
                      : [
                          styles.theirBubble,
                          { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                        ],
                  ]}
                >
                  {!isMe && (
                    <Text style={[styles.msgSender, { color: colors.primary }]}>
                      {msg.sender_name || `${msg.first_name || ''} ${msg.last_name || ''}`.trim()}
                    </Text>
                  )}
                  <Text style={[styles.msgText, { color: isMe ? colors.surface : colors.text }]}>
                    {msg.content}
                  </Text>
                  <Text
                    style={[
                      styles.msgTime,
                      { color: isMe ? 'rgba(255,255,255,0.65)' : colors.textMuted },
                    ]}
                  >
                    {formatTime(msg.created_at)}
                  </Text>
                </View>
              </Animated.View>
            );
          })
        )}
      </ScrollView>

      {/* Input */}
      <View
        style={[
          styles.inputBar,
          { backgroundColor: colors.surface, borderTopColor: colors.cardBorder },
        ]}
      >
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.cardBorder,
              color: colors.text,
            },
          ]}
          value={message}
          onChangeText={setMessage}
          placeholder="Write a message..."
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
          style={[
            styles.sendBtn,
            {
              backgroundColor: message.trim() ? colors.primary : colors.surfaceSecondary,
            },
          ]}
        >
          {sendMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Send
              size={18}
              color={message.trim() ? '#FFFFFF' : colors.textMuted}
              strokeWidth={2.2}
            />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, gap: 12, paddingBottom: 24 },
  loadingWrap: { padding: 60, alignItems: 'center' },
  msgWrapper: { flexDirection: 'row', gap: 8, maxWidth: '84%' },
  msgLeft: { alignSelf: 'flex-start' },
  msgRight: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  msgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  msgAvatarText: { fontSize: 13, fontWeight: '800' },
  msgBubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, gap: 4, maxWidth: '100%' },
  myBubble: { borderBottomRightRadius: 4 },
  theirBubble: { borderBottomLeftRadius: 4, borderWidth: 1 },
  msgSender: { fontSize: 11, fontWeight: '700', marginBottom: 1 },
  msgText: { fontSize: 14, lineHeight: 20 },
  msgTime: { fontSize: 10, alignSelf: 'flex-end', fontWeight: '600' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
