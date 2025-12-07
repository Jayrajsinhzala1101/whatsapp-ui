import React, { createContext, useContext, useState } from 'react';
import chatsData from '@/assets/data/chats.json';
import initialMessages from '@/assets/data/messages.json';

interface Chat {
    id: string;
    from: string;
    date: string;
    img: string;
    msg: string;
    read: boolean;
    unreadCount: number;
}

interface Message {
    id: string;
    chatId: string;
    from: number;
    date: string;
    msg: string;
}

interface ChatContextType {
    chats: Chat[];
    messages: Message[];
    sendMessage: (chatId: string, text: string) => void;
}

const ChatContext = createContext<ChatContextType>({
    chats: [],
    messages: [],
    sendMessage: () => { },
});

export const useChatContext = () => useContext(ChatContext);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
    const [chats, setChats] = useState<Chat[]>(chatsData);
    const [messages, setMessages] = useState<Message[]>(initialMessages);

    const sendMessage = (chatId: string, text: string) => {
        const date = new Date();
        const newMessage: Message = {
            id: Math.random().toString(36).substring(7),
            chatId,
            from: 1, // Represents 'Me'
            date: date.toISOString(),
            msg: text,
        };

        // Update messages list
        setMessages((prev) => [...prev, newMessage]);

        // Update chat list (last message)
        setChats((prevChats) =>
            prevChats.map((chat) => {
                if (chat.id === chatId) {
                    return { ...chat, msg: text, date: date.toISOString() };
                }
                return chat;
            })
        );
    };

    return (
        <ChatContext.Provider value={{ chats, messages, sendMessage }}>
            {children}
        </ChatContext.Provider>
    );
};
