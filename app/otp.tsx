import Colors from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Linking,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    Modal,
    FlatList,
    TouchableWithoutFeedback,
} from 'react-native';
import MaskInput from 'react-native-mask-input';
import { isClerkAPIResponseError, useSignIn, useSignUp } from '@clerk/clerk-expo';
import { CountryCodes } from '@/constants/CountryCodes';

const Page = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const keyboardVerticalOffset = Platform.OS === 'ios' ? 90 : 0;
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const { signUp, setActive } = useSignUp();
    const { signIn } = useSignIn();

    // Default to India
    const [selectedCountry, setSelectedCountry] = useState(CountryCodes.find((c) => c.iso === 'IN') || CountryCodes[0]);
    const [showCountryPicker, setShowCountryPicker] = useState(false);

    const openLink = () => {
        Linking.openURL('https://www.whatsapp.com/legal/privacy-policy');
    };

    const openAgeLink = () => {
        Linking.openURL('https://www.whatsapp.com/legal/age-terms');
    };

    const openMetaLink = () => {
        Linking.openURL('https://www.whatsapp.com/legal/meta-privacy-policy-how-we-work-together');
    };

    const sendOTP = async () => {
        console.log('sendOTP', phoneNumber);
        setLoading(true);

        try {
            await signUp!.create({
                phoneNumber,
            });
            console.log('TESafter createT: ', signUp!.createdSessionId);

            signUp!.preparePhoneNumberVerification();

            console.log('after prepare: ');
            router.push({ pathname: '/verify/[phone]', params: { phone: phoneNumber } });
        } catch (err) {
            console.log('error', JSON.stringify(err, null, 2));

            if (isClerkAPIResponseError(err)) {
                if (err.errors[0].code === 'form_identifier_exists') {
                    // User signed up before
                    console.log('User signed up before');
                    await trySignIn();
                } else {
                    setLoading(false);
                    Alert.alert('Error', err.errors[0].message);
                }
            }
        }
    };

    const trySignIn = async () => {
        console.log('trySignIn', phoneNumber);

        const { supportedFirstFactors } = await signIn!.create({
            identifier: phoneNumber,
        });

        const firstPhoneFactor: any = supportedFirstFactors.find((factor: any) => {
            return factor.strategy === 'phone_code';
        });

        const { phoneNumberId } = firstPhoneFactor;

        await signIn!.prepareFirstFactor({
            strategy: 'phone_code',
            phoneNumberId,
        });

        router.push({ pathname: '/verify/[phone]', params: { phone: phoneNumber, signin: 'true' } });
        setLoading(false);
    };

    const onSelectCountry = (country: any) => {
        setSelectedCountry(country);
        setPhoneNumber(''); // Clear number when changing format
        setShowCountryPicker(false);
    };

    return (
        <KeyboardAvoidingView
            keyboardVerticalOffset={keyboardVerticalOffset}
            style={{ flex: 1 }}
            behavior="padding">
            {loading && (
                <View style={[StyleSheet.absoluteFill, styles.loading]}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={{ fontSize: 18, padding: 10 }}>Sending code...</Text>
                </View>
            )}

            <View style={styles.container}>
                <Text style={styles.description}>
                    WhatsApp will need to verify your account. Carrier charges may apply.
                </Text>

                <View style={styles.list}>
                    <TouchableOpacity style={styles.listItem} onPress={() => setShowCountryPicker(true)}>
                        <Text style={styles.listItemText}>{selectedCountry.name}</Text>
                        <Ionicons name="chevron-forward" size={20} color={Colors.gray} />
                    </TouchableOpacity>
                    <View style={styles.separator} />

                    <MaskInput
                        value={phoneNumber}
                        keyboardType="numeric"
                        autoFocus
                        placeholder={`${selectedCountry.code} your phone number`}
                        onChangeText={(masked, unmasked) => {
                            setPhoneNumber(masked);
                        }}
                        mask={selectedCountry.mask}
                        style={styles.input}
                    />
                </View>

                <Text style={styles.legal}>
                    You must be{' '}
                    <Text style={styles.link} onPress={openAgeLink}>
                        at least 16 years old
                    </Text>{' '}
                    to register. Learn how WhatsApp works with the{' '}
                    <Text style={styles.link} onPress={openMetaLink}>
                        Meta Companies
                    </Text>
                    .
                </Text>

                <View style={{ flex: 1 }} />

                <TouchableOpacity
                    style={[styles.button, phoneNumber !== '' ? styles.enabled : null, { marginBottom: 20 }]}
                    onPress={sendOTP}>
                    <Text style={[styles.buttonText, phoneNumber !== '' ? styles.enabled : null]}>Next</Text>
                </TouchableOpacity>
            </View>

            <Modal visible={showCountryPicker} animationType="slide" transparent={true}>
                <TouchableWithoutFeedback onPress={() => setShowCountryPicker(false)}>
                    <View style={styles.modalOverlay} />
                </TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Country</Text>
                        <TouchableOpacity onPress={() => setShowCountryPicker(false)}>
                            <Ionicons name="close" size={24} color={Colors.gray} />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={CountryCodes}
                        keyExtractor={(item) => item.iso}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.countryRow} onPress={() => onSelectCountry(item)}>
                                <Text style={styles.countryName}>{item.name} ({item.code})</Text>
                            </TouchableOpacity>
                        )}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
        backgroundColor: Colors.background,
        gap: 20,
    },
    description: {
        fontSize: 14,
        color: Colors.gray,
    },
    legal: {
        fontSize: 12,
        textAlign: 'center',
        color: '#000',
    },
    link: {
        color: Colors.primary,
    },
    button: {
        width: '100%',
        alignItems: 'center',
        backgroundColor: Colors.lightGray,
        padding: 10,
        borderRadius: 10,
    },
    enabled: {
        backgroundColor: Colors.primary,
        color: '#fff',
    },
    buttonText: {
        color: Colors.gray,
        fontSize: 22,
        fontWeight: '500',
    },
    list: {
        backgroundColor: '#fff',
        width: '100%',
        borderRadius: 10,
        padding: 10,
    },
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 6,
        marginBottom: 10,
    },
    listItemText: {
        fontSize: 18,
        color: Colors.primary,
    },
    separator: {
        width: '100%',
        height: 1,
        backgroundColor: Colors.gray,
        opacity: 0.2,
    },
    input: {
        backgroundColor: '#fff',
        width: '100%',
        fontSize: 16,
        padding: 6,
        marginTop: 10,
    },

    loading: {
        zIndex: 10,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        height: '70%',
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    countryRow: {
        paddingVertical: 15,
    },
    countryName: {
        fontSize: 16,
    },
});

export default Page;
