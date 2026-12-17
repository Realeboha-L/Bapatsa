
import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  FlatList,
  StyleSheet,
} from "react-native";

import { getDistricts } from "../services/marketplaceService";
import { colors } from "../theme/colors";

export default function DistrictSelector({ value, onSelect }) {
  const [districts, setDistricts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDistricts() {
    try {
      setLoading(true);
      setError("");

      const data = await getDistricts();
      setDistricts(data.districts || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load districts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDistricts();
  }, []);

  const filteredDistricts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return districts;
    }

    return districts.filter((district) =>
      district.district_name.toLowerCase().includes(query)
    );
  }, [districts, search]);

  if (loading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateText}>Loading districts...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.errorText}>{error}</Text>

        <Pressable onPress={loadDistricts} style={styles.retryButton}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search for a district..."
        placeholderTextColor={colors.placeholder}
        style={styles.searchInput}
        autoCapitalize="words"
        accessibilityLabel="Search districts"
      />

      <FlatList
        data={filteredDistricts}
        keyExtractor={(item) => String(item.district_id)}
        scrollEnabled={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No districts match your search.
          </Text>
        }
        renderItem={({ item }) => {
          const isSelected =
            Number(value?.district_id ?? value) ===
            Number(item.district_id);

          return (
            <Pressable
              onPress={() => onSelect?.(item)}
              style={[
                styles.districtItem,
                isSelected && styles.selectedItem,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.districtName,
                  isSelected && styles.selectedText,
                ]}
              >
                {item.district_name}
              </Text>

              {isSelected && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stateContainer: {
    padding: 25,
    alignItems: "center",
  },
  stateText: {
    color: colors.textSecondary,
    marginTop: 10,
    fontSize: 13,
  },
  errorText: {
    color: colors.danger,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 12,
    padding: 10,
  },
  retryText: {
    color: colors.primary,
    fontWeight: "800",
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
  },
  districtItem: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
  },
  selectedItem: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  districtName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  selectedText: {
    color: colors.primary,
    fontWeight: "800",
  },
  checkmark: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "900",
  },
  emptyText: {
    textAlign: "center",
    color: colors.textSecondary,
    padding: 20,
  },
});
