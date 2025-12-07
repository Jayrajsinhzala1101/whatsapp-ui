import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';

export type BoxedIconProps = {
    name: React.ComponentProps<typeof Ionicons>['name'];
    backgroundColor: string;
};

const BoxedIcon = ({ name, backgroundColor }: BoxedIconProps) => {
    return (
        <View style={{ backgroundColor, padding: 4, borderRadius: 6 }}>
            <Ionicons name={name} size={22} color={'#fff'} />
        </View>
    );
};
export default BoxedIcon;