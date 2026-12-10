import { View, Text, Pressable, StyleSheet } from 'react-native';
import { FONTS } from '../styles/fonts';

type Props = {
    onAccept: () => void;
};

export default function WelcomeScreen({ onAccept }: Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Zanim zaczniemy</Text>

            <Text style={styles.description}>
                Aplikacja przechowuje wyniki quizów wyłącznie na tym urządzeniu. Wynik zawiera podany pseudonim, liczbę punktów i nazwę testu.
            </Text>
            <Text style={styles.description}>
                Ten ekran pojawia się tylko przy pierwszym uruchomieniu.
            </Text>

            <Pressable
                style={styles.button}
                onPress={onAccept}
            >
                <Text style={styles.buttonText}>
                    Akceptuję
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
        fontFamily: FONTS.heading
    },
    description: {
        textAlign: 'center',
        marginBottom: 30,
        fontFamily: FONTS.body
    },
    button: {
        backgroundColor: '#1e1192',
        padding: 16,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});