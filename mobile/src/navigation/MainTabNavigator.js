
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import MarketplaceHomeScreen from "../screens/MarketplaceHomeScreen";
import AccountScreen from "../screens/AccountScreen";
import SellScreen from "../screens/SellScreen";
import { colors } from "../theme/colors";

const Tab = createBottomTabNavigator();

function FeaturePlaceholder({ title, description, icon }) {
  const navigation = useNavigation();
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.placeholderContainer}>
      <View style={styles.placeholderContent}>
        <Text style={styles.placeholderIcon}>{icon}</Text>
        <Text style={styles.placeholderTitle}>{title}</Text>
        <Text style={styles.placeholderDescription}>
          {description}
        </Text>

        {!user && (
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => navigation.navigate("Login")}
            activeOpacity={0.8}
          >
            <Text style={styles.signInButtonText}>
              Sign in to continue
            </Text>
          </TouchableOpacity>
        )}

        {user && (
          <Text style={styles.comingSoon}>
            This feature is coming soon.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

function FavouritesScreen() {
  return (
    <FeaturePlaceholder
      title="Your favourites"
      description="Save interesting listings and find them easily whenever you return."
      icon="♡"
    />
  );
}

function AccountTabScreen() {
  const { user } = useAuth();

  if (user) {
    return <AccountScreen />;
  }

  return (
    <FeaturePlaceholder
      title="Your account"
      description="Sign in or create an account to manage your profile and marketplace activity."
      icon="◉"
    />
  );
}

const tabIcons = {
  Home: "⌂",
  Favourites: "♡",
  Sell: "+",
  Account: "◉",
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: "#E8E8E2",
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
          paddingBottom: 7,
          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginTop: 1,
        },

        tabBarIcon: ({ color, focused }) => (
          <View
            style={[
              styles.tabIconContainer,
              focused && styles.activeTabIconContainer,
            ]}
          >
            <Text
              style={[
                styles.tabIcon,
                { color },
                route.name === "Sell" && styles.sellIcon,
              ]}
            >
              {tabIcons[route.name]}
            </Text>
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        component={MarketplaceHomeScreen}
        options={{ tabBarLabel: "Home" }}
      />

      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarLabel: "Favourites" }}
      />

      <Tab.Screen
        name="Sell"
        component={SellScreen}
        options={{ tabBarLabel: "Sell" }}
      />

      <Tab.Screen
        name="Account"
        component={AccountTabScreen}
        options={{ tabBarLabel: "Account" }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    width: 34,
    height: 29,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  activeTabIconContainer: {
    backgroundColor: "#EAF0EC",
  },
  tabIcon: {
    fontSize: 23,
    fontWeight: "600",
    textAlign: "center",
  },
  sellIcon: {
    fontSize: 27,
    fontWeight: "400",
  },
  placeholderContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  placeholderContent: {
    alignItems: "center",
    width: "100%",
    maxWidth: 330,
  },
  placeholderIcon: {
    fontSize: 55,
    color: colors.primary,
    marginBottom: 20,
  },
  placeholderTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginBottom: 10,
  },
  placeholderDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  signInButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 25,
    minHeight: 48,
    justifyContent: "center",
  },
  signInButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  comingSoon: {
    marginTop: 22,
    fontSize: 13,
    color: colors.primary,
    fontWeight: "700",
  },
});