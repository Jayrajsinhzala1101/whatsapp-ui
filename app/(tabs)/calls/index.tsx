import Colors from '@/constants/Colors';
import { Stack } from 'expo-router';
import {
    View,
    Text,
    ScrollView,
    FlatList,
    Image,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useState } from 'react';
import { SegmentedControl } from '@/components/SegmentedControl';
import calls from '@/assets/data/calls.json';
import { defaultStyles } from '@/constants/Styles';
import { Ionicons } from '@expo/vector-icons';
import { format, isToday, isYesterday } from 'date-fns';
import Animated, {
    CurvedTransition,
    FadeInUp,
    FadeOutUp,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import SwipeableRow from '@/components/SwipeableRow';
import * as Haptics from 'expo-haptics';

const transition = CurvedTransition.delay(100);

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
        return 'Today';
    } else if (isYesterday(date)) {
        return 'Yesterday';
    } else {
        return format(date, 'dd/MM/yy');
    }
};

const Page = () => {
    const [selectedOption, setSelectedOption] = useState('All');
    const [items, setItems] = useState(calls);
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const editing = useSharedValue(-30);

    const onSegmentChange = (option: string) => {
        setSelectedOption(option);
        if (option === 'All') {
            setItems(calls);
        } else {
            setItems(calls.filter((call) => call.missed));
        }
    };

    const removeCall = (toDelete: any) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setItems(items.filter((item) => item.id !== toDelete.id));
    };

    const onEdit = () => {
        let editingNew = !isEditing;
        editing.value = editingNew ? 0 : -30;
        setIsEditing(editingNew);
    };

    const animatedRowStyles = useAnimatedStyle(() => ({
        transform: [{ translateX: withTiming(editing.value) }],
    }));

    const animatedPosition = useAnimatedStyle(() => ({
        transform: [{ translateX: withTiming(editing.value) }],
    }));

    const displayedItems = items.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <View style={{ flex: 1, backgroundColor: Colors.background }}>
            <Stack.Screen
                options={{
                    headerTitle: () => (
                        <SegmentedControl
                            options={['All', 'Missed']}
                            selectedOption={selectedOption}
                            onOptionPress={onSegmentChange}
                        />
                    ),
                    headerLeft: () => (
                        <TouchableOpacity onPress={onEdit}>
                            <Text style={{ color: Colors.primary, fontSize: 18 }}>
                                {isEditing ? 'Done' : 'Edit'}
                            </Text>
                        </TouchableOpacity>
                    ),
                    headerSearchBarOptions: {
                        placeholder: 'Search calls...',
                        onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
                    },
                }}
            />
            <Animated.View style={[defaultStyles.block, { flex: 1 }]} layout={transition}>
                <Animated.FlatList
                    skipEnteringExitingAnimations
                    data={displayedItems}
                    itemLayoutAnimation={transition}
                    keyExtractor={(item) => item.id.toString()}
                    ItemSeparatorComponent={() => <View style={defaultStyles.separator} />}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    contentInsetAdjustmentBehavior="automatic"
                    renderItem={({ item, index }) => (
                        <SwipeableRow onDelete={() => removeCall(item)}>
                            <Animated.View
                                entering={FadeInUp.delay(index * 20)}
                                exiting={FadeOutUp}
                                style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <AnimatedTouchableOpacity
                                    style={[animatedPosition, { paddingLeft: 8 }]}
                                    onPress={() => removeCall(item)}>
                                    <Ionicons name="remove-circle" size={24} color={Colors.red} />
                                </AnimatedTouchableOpacity>

                                <Animated.View
                                    style={[defaultStyles.item, { paddingLeft: 20 }, animatedRowStyles]}>
                                    <Image source={{ uri: item.img }} style={styles.avatar} />

                                    <View style={{ flex: 1, gap: 2 }}>
                                        <Text style={{ fontSize: 18, fontWeight: 'bold', color: item.missed ? Colors.red : '#000' }}>
                                            {item.name}
                                        </Text>

                                        <View style={{ flexDirection: 'row', gap: 4 }}>
                                            <Ionicons
                                                name={item.video ? 'videocam' : 'call'}
                                                size={16}
                                                color={Colors.gray}
                                            />
                                            <Text style={{ color: Colors.gray, flex: 1 }}>
                                                {item.incoming ? 'Incoming' : 'Outgoing'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            gap: 6,
                                            alignItems: 'center',
                                        }}>
                                        <Text style={{ color: Colors.gray }}>
                                            {formatDate(item.date)}
                                        </Text>
                                        <Ionicons
                                            name="information-circle-outline"
                                            size={24}
                                            color={Colors.primary}
                                        />
                                    </View>
                                </Animated.View>
                            </Animated.View>
                        </SwipeableRow>
                    )}
                />
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
});
export default Page;