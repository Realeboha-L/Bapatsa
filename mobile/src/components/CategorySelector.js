
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { getCategories } from "../services/marketplaceService";
import { colors } from "../theme/colors";

export default function CategorySelector({ value, onSelect }) {
  const [categories, setCategories] = useState([]);
  const [selectedPath, setSelectedPath] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCategories() {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const currentCategories =
    selectedPath.length === 0
      ? categories
      : selectedPath[selectedPath.length - 1].children || [];

  function handleCategoryPress(category) {
    const newPath = [...selectedPath, category];

    if (category.children?.length > 0) {
      setSelectedPath(newPath);
      return;
    }

    onSelect?.(category);
    setSelectedPath([]);
  }

  if (loading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateText}>Loading categories...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={loadCategories} style={styles.retryButton}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View>
      {selectedPath.length > 0 && (
        <Pressable
          onPress={() => setSelectedPath(selectedPath.slice(0, -1))}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
      )}

      {selectedPath.length > 0 && (
        <Text style={styles.pathText}>
          {selectedPath.map((item) => item.category_name).join("  ›  ")}
        </Text>
      )}

      {currentCategories.map((category) => (
        <Pressable
          key={category.category_id}
          style={styles.categoryItem}
          onPress={() => handleCategoryPress(category)}
        >
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>
              {category.category_name}
            </Text>

            {category.children?.length > 0 && (
              <Text style={styles.categoryHint}>
                {category.children.length} subcategories
              </Text>
            )}
          </View>

          <Text style={styles.arrow}>›</Text>
        </Pressable>
      ))}

      {currentCategories.length === 0 && (
        <Text style={styles.stateText}>No categories available.</Text>
      )}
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
  backButton: {
    paddingVertical: 12,
  },
  backText: {
    color: colors.primary,
    fontWeight: "800",
    fontSize: 15,
  },
  pathText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 12,
  },
  categoryItem: {
    backgroundColor: colors.surface,
    borderRadius: 13,
    padding: 16,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  categoryHint: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  arrow: {
    color: colors.primary,
    fontSize: 25,
    marginLeft: 10,
  },
});
