import Colors from '@/constants/Colors';
import { useSignUp, isClerkAPIResponseError, useSignIn } from '@clerk/clerk-expo';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import {
    CodeField,
    Cursor,
    useBlurOnFulfill,
    useClearByFocusCell,
} from 'react-native-confirmation-code-field';

const CELL_COUNT = 6;

const Page = () => {
    const { phone, signin } = useLocalSearchParams<{ phone: string; signin: string }>();
    const [code, setCode] = useState('');
    const router = useRouter(); // Initialize router

    const ref = useBlurOnFulfill({ value: code, cellCount: CELL_COUNT });
    const [props, getCellOnLayoutHandler] = useClearByFocusCell({
        value: code,
        setValue: setCode,
    });
    const { signUp, setActive } = useSignUp();
    const { signIn } = useSignIn();

    useEffect(() => {
        if (code.length === 6) {
            console.log('verify', code);

            if (signin === 'true') {
                console.log('signin');
                verifySignIn();
            } else {
                verifyCode();
            }
        }
    }, [code]);

    const verifyCode = async () => {
        try {
            Alert.alert('Debug', 'Verifying Code...');
            await signUp!.attemptPhoneNumberVerification({
                code,
            });

            Alert.alert('Debug', 'Verification Successful. Setting Session...');
            await setActive!({ session: signUp!.createdSessionId });
            router.push('/(tabs)/chats');
        } catch (err) {
            console.log('error', JSON.stringify(err, null, 2));
            if (isClerkAPIResponseError(err)) {
                Alert.alert('Error', err.errors[0].message);
            } else {
                Alert.alert('Error', 'Unknown error occurred during verification');
            }
        }
    };

    const verifySignIn = async () => {
        try {
            Alert.alert('Debug', 'Verifying Sign In...');
            await signIn!.attemptFirstFactor({
                strategy: 'phone_code',
                code,
            });

            Alert.alert('Debug', 'Sign In Successful. Setting Session...');
            await setActive!({ session: signIn!.createdSessionId });
            router.push('/(tabs)/chats');
        } catch (err) {
            console.log('error', JSON.stringify(err, null, 2));
            if (isClerkAPIResponseError(err)) {
                Alert.alert('Error', err.errors[0].message);
            } else {
                Alert.alert('Error', 'Unknown error occurred during sign in');
            }
        }
    };

    const resendCode = async () => {
        try {
            if (signin === 'true') {
                const { supportedFirstFactors } = await signIn!.create({
                    identifier: phone!,
                });

                const firstPhoneFactor: any = supportedFirstFactors?.find((factor: any) => {
                    return factor.strategy === 'phone_code';
                });

                if (firstPhoneFactor) {
                    const { phoneNumberId } = firstPhoneFactor;

                    await signIn!.prepareFirstFactor({
                        strategy: 'phone_code',
                        phoneNumberId,
                    });
                }
            } else {
                await signUp!.create({
                    phoneNumber: phone!,
                });
                signUp!.preparePhoneNumberVerification();
            }
            Alert.alert('Sent', 'Code resent successfully');
        } catch (err) {
            console.log('error', JSON.stringify(err, null, 2));
            if (isClerkAPIResponseError(err)) {
                Alert.alert('Error', err.errors[0].message);
            }
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: phone }} />
            <Text style={styles.legal}>We have sent you an SMS with a code to the number above.</Text>
            <Text style={styles.legal}>
                To complete your phone number verification, please enter the 6-digit activation code.
            </Text>

            <CodeField
                ref={ref}
                {...props}
                value={code}
                onChangeText={setCode}
                cellCount={CELL_COUNT}
                rootStyle={styles.codeFieldRoot}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                renderCell={({ index, symbol, isFocused }) => (
                    <View
                        // Make sure that you pass onLayout={getCellOnLayoutHandler(index)} prop to root component of "Cell"
                        onLayout={getCellOnLayoutHandler(index)}
                        key={index}
                        style={[styles.cellRoot, isFocused && styles.focusCell]}>
                        <Text style={styles.cellText}>{symbol || (isFocused ? <Cursor /> : null)}</Text>
                    </View>
                )}
            />

            <TouchableOpacity style={styles.button} onPress={resendCode}>
                <Text style={styles.buttonText}>Didn't receive a verification code?</Text>
            </TouchableOpacity>
        </View>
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
    legal: {
        fontSize: 14,
        textAlign: 'center',
        color: '#000',
    },
    button: {
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        color: Colors.primary,
        fontSize: 18,
    },
    codeFieldRoot: {
        marginTop: 20,
        width: 260,
        marginLeft: 'auto',
        marginRight: 'auto',
        gap: 4,
    },
    cellRoot: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomColor: '#ccc',
        borderBottomWidth: 1,
    },
    cellText: {
        color: '#000',
        fontSize: 36,
        textAlign: 'center',
    },
    focusCell: {
        paddingBottom: 4,
        borderBottomColor: '#000',
        borderBottomWidth: 2,
    },
});

export default Page;