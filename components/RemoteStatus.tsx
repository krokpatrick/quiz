import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { FONTS } from '../styles/fonts';

export default function RemoteStatus({
    loading,
    error,
    reload,
}: {
    loading: boolean;
    error: string | null;
    reload: () => Promise<void>;
}) {
    if (!loading && !error) return null;

    return (
        <View style={styles.container}>
            {loading ? (
                <>
                    <ActivityIndicator
                        size="large"
                        color="#1e1192"
                    />

                    <Text style={styles.message}>
                        Loading...
                    </Text>
                </>
            ) : (
                <>
                    <Text style={styles.message}>
                        {error}
                    </Text>

                    <Pressable
                        style={styles.button}
                        onPress={() => void reload()}
                    >
                        <Text style={styles.buttonText}>
                            Retry
                        </Text>
                    </Pressable>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: 'center',
        gap: 12,
    },
    message: {
        fontFamily: FONTS.body,
        textAlign: 'center',
        fontSize: 16,
    },
    button: {
        backgroundColor: '#1e1192',
        padding: 12,
        borderRadius: 8,
    },
    buttonText: {
        fontFamily: FONTS.body,
        color: 'white',
    },
});