import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";

export default function AccountScreen() {
  const { user, signOut } = useAuth();

  if (!user) {
    return null;
  }

  const verificationStatus = (verified) =>
    verified ? "Verified" : "Not verified";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.brand}>BAPATSA</Text>
          <Text style={styles.headerTitle}>My account</Text>
          <Text style={styles.headerDescription}>
            Manage your account information.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.full_name?.charAt(0)?.toUpperCase() || "B"}
            </Text>
          </View>

          <Text style={styles.name}>{user.full_name}</Text>

          <Text style={styles.accountId}>
            Account #{user.account_id}
          </Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {user.account_status?.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal information</Text>

        <View style={styles.infoCard}>
          <InfoRow label="Full name" value={user.full_name} />
          <InfoRow label="Email" value={user.email || "Not provided"} />
          <InfoRow label="Phone" value={user.phone || "Not provided"} />
        </View>

        <Text style={styles.sectionTitle}>Verification</Text>

        <View style={styles.infoCard}>
          <InfoRow
            label="Email verification"
            value={verificationStatus(user.email_verified)}
          />

          <InfoRow
            label="Phone verification"
            value={verificationStatus(user.phone_verified)}
          />
        </View>

        {user.account_status === "pending" && (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Complete your verification</Text>
            <Text style={styles.noticeText}>
              Your account is registered. Verification features will
              be available in a later Bapatsa development phase.
            </Text>
          </View>
        )}

        <Pressable
          onPress={signOut}
          style={styles.logoutButton}
          accessibilityRole="button"
        >
          <Text style={styles.logoutText}>Sign out</Text>
        </Pressable>

        <Text style={styles.footer}>
          Bapatsa · Your community, your marketplace.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: colors.primary,
    padding: 25,
    paddingTop: 35,
    paddingBottom: 65,
  },

  brand: {
    color: colors.accent,
    fontWeight: "900",
    letterSpacing: 3,
    fontSize: 15,
  },

  headerTitle: {
    color: colors.white,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 25,
  },

  headerDescription: {
    color: "#DCE8E1",
    fontSize: 14,
    marginTop: 7,
  },

  profileCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 22,
    marginTop: -38,
    borderRadius: 20,
    alignItems: "center",
    padding: 23,
    elevation: 2,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: colors.primary,
    fontSize: 30,
    fontWeight: "800",
  },

  name: {
    fontSize: 21,
    fontWeight: "800",
    color: colors.text,
    marginTop: 14,
  },

  accountId: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  statusBadge: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 14,
  },

  statusText: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    marginHorizontal: 24,
    marginTop: 28,
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginHorizontal: 22,
    paddingHorizontal: 17,
  },

  infoRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  infoLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 5,
  },

  infoValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },

  notice: {
    backgroundColor: colors.accentLight,
    marginHorizontal: 22,
    marginTop: 23,
    borderRadius: 13,
    padding: 16,
  },

  noticeTitle: {
    color: colors.primaryDark,
    fontWeight: "800",
    fontSize: 14,
  },

  noticeText: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  logoutButton: {
    marginHorizontal: 22,
    marginTop: 28,
    height: 54,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    marginTop: 25,
    color: colors.textSecondary,
    fontSize: 11,
  },
});