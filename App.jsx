/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import {
  useColorScheme,
  View,
  Text,
  PermissionsAndroid,
  Platform,
  Alert,
  Linking,
  Pressable,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import './global.css';

import {
  isSuccessResponse,
  isNoSavedCredentialFoundResponse,
  GoogleSignin,
  GoogleSigninButton,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { enableScreens } from 'react-native-screens';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

enableScreens(); // Call this before any components render
const Tab = createBottomTabNavigator();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Home') iconName = 'home';
            else if (route.name === 'Settings') iconName = 'settings';

            return <Ionicons name={iconName} size={20} color={color} />;
          },
          tabBarActiveTintColor: '#2f95dc',
          tabBarInactiveTintColor: 'gray',
          tabBarIndicatorStyle: { backgroundColor: '#2f95dc', height: 3 },
          tabBarLabelStyle: { fontWeight: 'bold', fontSize: 13 },
        })}
      >
        <Tab.Screen name="Home" component={HomeStackScreen} />
        <Tab.Screen name="Settings" component={SettingsStackScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const HomeStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();

function HomeStackScreen() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="Details" component={DetailsScreen} />
    </HomeStack.Navigator>
  );
}

function SettingsStackScreen() {
  return (
    <SettingsStack.Navigator>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
    </SettingsStack.Navigator>
  );
}

function DetailsScreen() {
  return (
    <View className="flex justify-center items-center">
      <Text>Here's the details page</Text>
    </View>
  );
}

function SettingsScreen() {
  return (
    <View className="flex justify-center items-center">
      <Text>This is Settings Page</Text>
    </View>
  );
}

function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);

  // Request permission for Android
  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');

      if (status === 'granted') {
        return true;
      }

      if (status === 'denied') {
        Alert.alert(
          'Permission Denied',
          'We need your location to provide better service. Please enable it in settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                if (Platform.OS === 'ios') {
                  // Opens the specific settings page for your app
                  Linking.openURL('app-settings:');
                } else {
                  // Opens the general settings for Android
                  Linking.openSettings();
                }
              },
            },
          ],
        );
      }

      if (status === 'disabled') {
        Alert.alert('Error', 'Please turn on GPS on your device.');
      }

      return false;
    }
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const getLocation = async () => {
    const hasPermission = await requestLocationPermission();

    if (hasPermission) {
      Geolocation.getCurrentPosition(
        position => {
          console.log(position);
          setLocation(position);
        },
        error => {
          console.log(error.code, error.message);
          setLocation(null);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
      );
    }
  };

  return (
    <View className="flex-1 w-full justify-center items-center bg-white">
      {/* Nativewind */}
      <Text className="text-lg font-bold text-blue-500">
        Hello, NativeWind without Expo!
      </Text>
      {/* Social Signin */}
      <GoogleSigninButton
        onPress={signIn}
        size={GoogleSigninButton.Size.Wide} // e.g., Wide, Standard, Icon
        color={GoogleSigninButton.Color.Dark} // e.g., Dark, Light
      />
      {/* Geolocation */}
      <View className="flex">
        <Text>Latitude: {location?.coords.latitude}</Text>
        <Text>Longitude: {location?.coords.longitude}</Text>
      </View>

      <View className="w-[150px]">
        <Pressable
          onPress={getLocation}
          className="bg-amber-500 p-4 mt-5 rounded-lg flex justify-center"
        >
          <Text className="color-white font-semibold text-center">
            Get Location
          </Text>
        </Pressable>
      </View>

      <View className="w-[150px]">
        <Pressable
          onPress={() => navigation.navigate('Details')}
          className="bg-red-600 p-4 mt-5 rounded-lg flex justify-center"
        >
          <Text className="color-white font-semibold text-center">
            Go to Details
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const signIn = async () => {
  try {
    GoogleSignin.configure({
      iosClientId:
        '618082644625-974asj36lekoi0785736m9l9pkdp2o39.apps.googleusercontent.com',
    }); // move this to after your app starts
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();

    if (isSuccessResponse(response)) {
      // read user's info
      console.log(response.data);
    } else if (isNoSavedCredentialFoundResponse(response)) {
      // Android and Apple only.
      // No saved credential found (user has not signed in yet, or they revoked access)
      // call `createAccount()`
      console.log(
        'No saved credential found (user has not signed in yet, or they revoked access)',
      );
    }
  } catch (error) {
    console.error(error);
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.ONE_TAP_START_FAILED:
          // Android-only, you probably have hit rate limiting.
          // You can still call `presentExplicitSignIn` in this case.
          console.log('Android-only, ONE_TAP_START_FAILED');
          break;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          // Android: play services not available or outdated.
          // Get more details from `error.userInfo`.
          // Web: when calling an unimplemented api (requestAuthorization)
          // or when the Google Client Library is not loaded yet.
          console.log('Android: play services not available or outdated.');
          break;
        default:
          console.log('error happened: ' + error);
        // something else happened
      }
    } else {
      // an error that's not related to google sign in occurred
      console.error(error);
    }
  }
};

export default App;
