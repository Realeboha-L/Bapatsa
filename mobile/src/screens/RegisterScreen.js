import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import FormField from "../components/FormField";
import PrimaryButton from "../components/PrimaryButton";

import { registerAccount } from "../services/authService";
import { colors } from "../theme/colors";

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister() {
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() && !phone.trim()) {
      setError("Enter at least an email address or phone number.");
      return;
    }

    if (password.length < 12) {
      setError("Your password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    const accountData = {
      full_name: fullName.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      password,
    };

    try {
      setSubmitting(true);

      await registerAccount(accountData);

      Alert.alert(
        "Account created",
        "Your Bapatsa account has been created successfully. You can now sign in.",
        [
          {
            text: "Continue",
            onPress: () => navigation.replace("Login"),
          },
        ]
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create your account. Please try again."
      );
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
          <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.back}>‹ Back</Text>
            </Pressable>

            <Text style={styles.brand}>BAPATSA</Text>

            <Text style={styles.title}>Create your account.</Text>

            <Text style={styles.description}>
              Join your community and start buying and selling.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Your details</Text>

            <Text style={styles.subtitle}>
              Tell us a little about yourself.
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <FormField
              label="Full name"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              autoCapitalize="words"
              autoComplete="name"
            />

            <FormField
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoComplete="email"
            />

            <FormField
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+266..."
              keyboardType="phone-pad"
              autoComplete="tel"
            />

            <Text style={styles.hint}>
              You must provide at least an email address or phone number.
            </Text>

            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              rightLabel={showPassword ? "Hide" : "Show"}
              onRightPress={() => setShowPassword(!showPassword)}
            />

            <Text style={styles.hint}>
              Use at least 12 characters.
            </Text>

            <FormField
              label="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Enter your password again"
              secureTextEntry={!showPassword}
              autoComplete="new-password"
            />

            <PrimaryButton
              title="Create account"
              onPress={handleRegister}
              loading={submitting}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Already have an account?
              </Text>

              <Pressable onPress={() => navigation.navigate("Login")}>
                <Text style={styles.link}>Sign in</Text>
              </Pressable>
            </View>

            <Text style={styles.bottomNote}>
              By creating an account, you agree to use Bapatsa responsibly.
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

  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 25,
    paddingTop: 18,
    paddingBottom: 48,
  },

  back: {
    color: colors.white,
    fontSize: 15,
    marginBottom: 30,
  },

  brand: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 3,
  },

  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "800",
    marginTop: 22,
  },

  description: {
    color: "#DCE8E1",
    fontSize: 14,
    marginTop: 9,
    lineHeight: 21,
  },

  card: {
    backgroundColor: colors.background,
    marginTop: -25,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 25,
    paddingBottom: 40,
  },

  heading: {
    color: colors.text,
    fontSize: 23,
    fontWeight: "800",
  },

  subtitle: {
    color: colors.textSecondary,
    marginTop: 7,
    marginBottom: 24,
    fontSize: 14,
  },

  hint: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: -12,
    marginBottom: 18,
  },

  errorBox: {
    backgroundColor: colors.dangerLight,
    borderRadius: 10,
    padding: 13,
    marginBottom: 18,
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
    fontWeight: "800",
    fontSize: 13,
  },

  bottomNote: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 30,
  },
});