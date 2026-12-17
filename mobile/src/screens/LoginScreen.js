
import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import FormField from "../components/FormField";
import PrimaryButton from "../components/PrimaryButton";

import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setError("");

    if (!identifier.trim() || !password) {
      setError(
        "Please enter your email or phone number and password."
      );
      return;
    }

    try {
      setSubmitting(true);

      await signIn(identifier.trim(), password);

      // Return the authenticated user to the public marketplace.
      navigation.replace("MainTabs");

    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to connect to Bapatsa. Check your network and try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>B</Text>
              </View>

              <Text style={styles.brand}>BAPATSA</Text>
            </View>

            <Text style={styles.tagline}>
              YOUR COMMUNITY. YOUR MARKETPLACE.
            </Text>

            <Text style={styles.heroTitle}>
              Welcome{"\n"}back.
            </Text>

            <Text style={styles.heroDescription}>
              Discover great finds and connect with buyers and sellers
              in your community.
            </Text>

            <View style={styles.decorativeCircle} />
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Sign in</Text>

            <Text style={styles.subtitle}>
              Enter your account details to continue.
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <FormField
              label="Email address or phone number"
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="Enter email or phone"
              autoCapitalize="none"
              autoComplete="username"
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              autoComplete="current-password"
              rightLabel={showPassword ? "Hide" : "Show"}
              onRightPress={() => setShowPassword(!showPassword)}
            />

            <PrimaryButton
              title="Sign in"
              onPress={handleLogin}
              loading={submitting}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Don't have an account?
              </Text>

              <Pressable
                onPress={() => navigation.navigate("Register")}
                disabled={submitting}
              >
                <Text style={styles.link}>Create account</Text>
              </Pressable>
            </View>

            <Text style={styles.bottomNote}>
              A better way to buy and sell locally.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flexGrow: 1,
  },

  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: 27,
    paddingTop: 28,
    paddingBottom: 65,
    overflow: "hidden",
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  logo: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  logoText: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.primaryDark,
  },

  brand: {
    color: colors.white,
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: 2.5,
  },

  tagline: {
    color: "#C9D9D0",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 35,
    fontWeight: "700",
  },

  heroTitle: {
    color: colors.white,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: "800",
    marginTop: 12,
  },

  heroDescription: {
    color: "#DCE8E1",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    maxWidth: 300,
  },

  decorativeCircle: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 30,
    borderColor: "rgba(255,255,255,0.06)",
    right: -65,
    top: 100,
  },

  card: {
    backgroundColor: colors.background,
    marginTop: -32,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 25,
    paddingTop: 30,
    paddingBottom: 35,
    flex: 1,
  },

  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "800",
  },

  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 7,
    marginBottom: 25,
  },

  errorBox: {
    backgroundColor: colors.dangerLight,
    borderRadius: 10,
    padding: 13,
    marginBottom: 17,
  },

  errorText: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 19,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 25,
  },

  footerText: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  link: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "800",
  },

  bottomNote: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 35,
  },
});
