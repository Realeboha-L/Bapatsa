import React from "react";

import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { colors } from "../theme/colors";

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
}) {
  const unavailable = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={unavailable}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        pressed && !unavailable && styles.pressed,
        unavailable && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  pressed: {
    backgroundColor: colors.primaryDark,
    transform: [{ scale: 0.99 }],
  },

  disabled: {
    opacity: 0.6,
  },

  text: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});