import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import communities from '@/assets/data/communities.json';
import Colors from '@/constants/Colors';
import { defaultStyles } from '@/constants/Styles';
import { Ionicons } from '@expo/vector-icons';

const Page = () => {
  return (
    <ScrollView style={defaultStyles.container} contentInsetAdjustmentBehavior="automatic">
      <TouchableOpacity style={styles.newItem}>
        <View style={styles.iconContainer}>
          <Ionicons name="people" size={30} color="#fff" />
        </View>
        <Text style={styles.newItemText}>New Community</Text>
      </TouchableOpacity>

      <View style={[defaultStyles.separator, { marginLeft: 16 }]} />

      <FlatList
        data={communities}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item}>
            <Image source={{ uri: item.img }} style={styles.img} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.message} numberOfLines={2}>{item.lastMessage}</Text>
            </View>
            <Text style={styles.date}>{item.date}</Text>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={[defaultStyles.separator, { marginLeft: 76 }]} />}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
    backgroundColor: '#fff',
  },
  img: {
    width: 50,
    height: 50,
    borderRadius: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  date: {
    fontSize: 12,
    color: '#666',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  newItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
    backgroundColor: '#fff',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#ccc',
    borderWidth: 1, // Placeholder look
  },
  newItemText: {
    fontSize: 16,
    fontWeight: 'bold',
  }

});
export default Page;