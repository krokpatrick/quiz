import { FONTS } from '../styles/fonts';

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HomeStackParamList, RootDrawerParamList } from "./types";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { Pressable, Text } from "react-native";

import HomeScreen from "../screens/HomeScreen";
import QuizScreen from "../screens/QuizScreen";
import ResultsScreen from "../screens/ResultsScreen";
import DrawerContent from "./DrawerContent";
import ScoreScreen from "../screens/ScoreScreen";
import { getFocusedRouteNameFromRoute } from "@react-navigation/native";

const Stack = createNativeStackNavigator<HomeStackParamList>();
const Drawer = createDrawerNavigator<RootDrawerParamList>();

function HomeStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen
                name="Home"
                component={HomeScreen}
            />

            <Stack.Screen
                name="Quiz"
                component={QuizScreen}
            />

            <Stack.Screen
                name="Score"
                component={ScoreScreen}
            />
        </Stack.Navigator>
    );
}

export function RootNavigator() {
    return (
        <Drawer.Navigator
            screenOptions={{ headerTitleStyle: { fontFamily: FONTS.heading, fontWeight: "normal" } }}
            drawerContent={(props) => <DrawerContent {...props} />}
        >
            <Drawer.Screen
                name="Main"
                component={HomeStack}
                options={({ route, navigation }) => {
                    const activeRouteName =
                        getFocusedRouteNameFromRoute(route) ?? 'Home';

                    const isQuiz = activeRouteName === 'Quiz';
                    const isScore = activeRouteName === 'Score';

                    return {
                        title: isQuiz ? 'Test' : isScore? 'Wynik' : 'Main',

                        headerLeft: isQuiz
                            ? () => (
                                <Pressable
                                    onPress={() => navigation.navigate('Main', {
                                        screen: 'Home',
                                    })}
                                    style={{ paddingRight: 16 }}
                                >
                                    <Text style={{ fontSize: 24, fontFamily: FONTS.body }}>
                                        ←
                                    </Text>
                                </Pressable>
                            )
                            : undefined,

                        swipeEnabled: !isQuiz,
                    };
                }}
            />

            <Drawer.Screen
                name="Results"
                component={ResultsScreen}
                options={{
                    title: 'Results',
                }}
            />
        </Drawer.Navigator>
    );
}
