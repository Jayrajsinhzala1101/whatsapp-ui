import { View, Text, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import ChatRow from '@/components/ChatRow';
import { defaultStyles } from '@/constants/Styles';
import { useChatContext } from '@/context/ChatContext';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/Colors';

const Page = () => {
    const { chats } = useChatContext();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredChats = chats.filter((chat) =>
        chat.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.msg.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <>
            <Stack.Screen
                options={{
                    headerLeft: () => null,
                    headerRight: () => null,
                    headerSearchBarOptions: {
                        placeholder: 'Search chats...',
                        onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
                    },
                }}
            />
            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={{ backgroundColor: '#fff' }}>
                <FlatList
                    data={filteredChats}
                    renderItem={({ item }) => <ChatRow {...item} />}
                    keyExtractor={(item) => item.id.toString()}
                    ItemSeparatorComponent={() => (
                        <View style={[defaultStyles.separator, { marginLeft: 90 }]} />
                    )}
                    scrollEnabled={false}
                />
            </ScrollView>
        </>
    );
};
export default Page;