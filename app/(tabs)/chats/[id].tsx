import ChatMessageBox from '@/components/ChatMessageBox';
import ReplyMessageBar from '@/components/ReplyMessageBar';
import Colors from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import {
    GiftedChat,
    Bubble,
    InputToolbar,
    Send,
    SystemMessage,
    IMessage,
} from 'react-native-gifted-chat';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useChatContext } from '@/context/ChatContext';

const Page = () => {
    const { id } = useLocalSearchParams();
    const { chats, messages: allMessages, sendMessage } = useChatContext();
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [text, setText] = useState('');
    const insets = useSafeAreaInsets();

    const [replyMessage, setReplyMessage] = useState<IMessage | null>(null);
    const swipeableRowRef = useRef<Swipeable | null>(null);

    useEffect(() => {
        // Filter messages for this chat from the global context
        const chatMessages = allMessages.filter((m) => m.chatId === id);

        // Transform to GiftedChat format (reverse order usually expected)
        const formattedMessages = chatMessages.map((message) => {
            return {
                _id: message.id,
                text: message.msg,
                createdAt: new Date(message.date),
                user: {
                    _id: message.from,
                    name: message.from ? 'You' : 'User',
                },
            };
        }).reverse(); // GiftedChat expects newest first

        setMessages([
            ...formattedMessages,
            {
                _id: 0,
                system: true,
                text: 'Messages are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.',
                createdAt: new Date(),
                user: {
                    _id: 0,
                    name: 'System',
                },
            },
        ]);
    }, [allMessages, id]);

    const chat = chats.find((c) => c.id === id);

    const onSend = useCallback((newMessages: IMessage[] = []) => {
        if (newMessages.length > 0 && id) {
            // Update global state, which will trigger the useEffect above to update local UI
            sendMessage(Array.isArray(id) ? id[0] : id, newMessages[0].text);
        }
    }, [id, sendMessage]);

    const renderInputToolbar = (props: any) => {
        return (
            <InputToolbar
                {...props}
                containerStyle={{ backgroundColor: Colors.background }}
                renderActions={() => (
                    <View style={{ height: 44, justifyContent: 'center', alignItems: 'center', left: 5 }}>
                        <Ionicons name="add" color={Colors.primary} size={28} />
                    </View>
                )}
            />
        );
    };

    const updateRowRef = useCallback(
        (ref: any) => {
            if (
                ref &&
                replyMessage &&
                ref.props.children.props.currentMessage?._id === replyMessage._id
            ) {
                swipeableRowRef.current = ref;
            }
        },
        [replyMessage]
    );

    useEffect(() => {
        if (replyMessage && swipeableRowRef.current) {
            swipeableRowRef.current.close();
            swipeableRowRef.current = null;
        }
    }, [replyMessage]);

    return (
        <ImageBackground
            source={require('@/assets/images/pattern.png')}
            style={{
                flex: 1,
                backgroundColor: Colors.background,
                marginBottom: insets.bottom,
            }}>
            <Stack.Screen options={{ headerTitle: chat?.from || 'Chat' }} />
            <GiftedChat
                messages={messages}
                onSend={(messages: any) => onSend(messages)}
                onInputTextChanged={setText}
                user={{
                    _id: 1,
                }}
                renderSystemMessage={(props) => (
                    <SystemMessage {...props} textStyle={{ color: Colors.gray }} />
                )}
                bottomOffset={insets.bottom}
                renderAvatar={null}
                maxComposerHeight={100}
                textInputProps={styles.composer}
                renderBubble={(props) => {
                    return (
                        <Bubble
                            {...props}
                            textStyle={{
                                right: {
                                    color: '#000',
                                },
                            }}
                            wrapperStyle={{
                                left: {
                                    backgroundColor: '#fff',
                                },
                                right: {
                                    backgroundColor: Colors.lightGreen,
                                },
                            }}
                            timeTextStyle={{
                                left: {
                                    color: Colors.gray,
                                },
                                right: {
                                    color: Colors.gray,
                                },
                            }}
                        />
                    );
                }}
                renderSend={(props) => (
                    <View
                        style={{
                            height: 44,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 14,
                            paddingHorizontal: 14,
                        }}>
                        {text === '' && (
                            <>
                                <Ionicons name="camera-outline" color={Colors.primary} size={28} />
                                <Ionicons name="mic-outline" color={Colors.primary} size={28} />
                            </>
                        )}
                        {text !== '' && (
                            <Send
                                {...props}
                                containerStyle={{
                                    justifyContent: 'center',
                                }}>
                                <Ionicons name="send" color={Colors.primary} size={28} />
                            </Send>
                        )}
                    </View>
                )}
                renderInputToolbar={renderInputToolbar}
                renderChatFooter={() => (
                    <ReplyMessageBar clearReply={() => setReplyMessage(null)} message={replyMessage} />
                )}
                onLongPress={(context, message) => setReplyMessage(message)}
                renderMessage={(props) => (
                    <ChatMessageBox
                        {...props}
                        setReplyOnSwipeOpen={setReplyMessage}
                        updateRowRef={updateRowRef}
                    />
                )}
            />
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    composer: {
        backgroundColor: '#fff',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.lightGray,
        paddingHorizontal: 10,
        paddingTop: 8,
        fontSize: 16,
        marginVertical: 4,
    },
});

export default Page;