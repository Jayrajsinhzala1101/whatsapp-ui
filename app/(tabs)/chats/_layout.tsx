import { Stack } from 'expo-router';
import { ChatProvider } from '@/context/ChatContext';

export default function ChatsLayout() {
  return (
    <ChatProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Chats' }} />
        <Stack.Screen name="[id]" options={{ title: 'Chat' }} />
      </Stack>
    </ChatProvider>
  );
}
