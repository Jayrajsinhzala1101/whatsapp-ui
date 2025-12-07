import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import updates from '@/assets/data/updates.json';
import Colors from '@/constants/Colors';
import { defaultStyles } from '@/constants/Styles';
import { Ionicons } from '@expo/vector-icons';

const Page = () => {
  return (
    <ScrollView style={defaultStyles.container} contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false}>

      {/* My Status */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.item}>
          <View>
            <Image source={{ uri: 'https://i.pravatar.cc/150?u=me' }} style={styles.img} />
            <View style={styles.addIcon}>
              <Ionicons name="add" size={16} color="#fff" />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>My Status</Text>
            <Text style={styles.message}>Tap to add status update</Text>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionHeader}>Recent updates</Text>

      <View style={styles.section}>
        <FlatList
          data={updates}
          scrollEnabled={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={[styles.statusRing, { borderColor: Colors.primary }]}>
                <Image source={{ uri: item.img }} style={styles.statusImg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.message}>{item.time}</Text>
              </View>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={[defaultStyles.separator, { marginLeft: 76 }]} />}
        />
      </View>

      <Text style={styles.sectionHeader}>Viewed updates</Text>
      <View style={styles.section}>
        <TouchableOpacity style={styles.item}>
          <View style={[styles.statusRing, { borderColor: '#ccc' }]}>
            <Image source={{ uri: 'https://i.pravatar.cc/150?u=v1' }} style={styles.statusImg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>Suresh</Text>
            <Text style={styles.message}>Yesterday</Text>
          </View>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  section: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    // marginBottom: 10,
  },
  sectionHeader: {
    padding: 14,
    paddingBottom: 8,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    textTransform: 'uppercase',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 14,
    gap: 14,
  },
  img: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  statusRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  statusImg: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  addIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 14,
    color: '#666',
  }
});
export default Page;