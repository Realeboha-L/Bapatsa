
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { colors } from "../theme/colors";

export function formatListingPrice(price, currency = "LSL") {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return `${currency} ${price}`;
  }

  return `${currency} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ListingCard({ listing, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`View ${listing.title}`}
    >
      <View style={styles.imagePlaceholder}>
        <Text style={styles.imageIcon}>▧</Text>
        <Text style={styles.imageLabel}>No image</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.price}>
          {formatListingPrice(
            listing.price,
            listing.currency_code
          )}
        </Text>

        <Text style={styles.title} numberOfLines={2}>
          {listing.title}
        </Text>

        <Text style={styles.category} numberOfLines={1}>
          {listing.category?.category_name || "General"}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.location} numberOfLines={1}>
            ⌖ {listing.district?.district_name || "Lesotho"}
          </Text>

          {listing.item_condition && (
            <Text style={styles.condition}>
              {listing.item_condition.replace("_", " ")}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48.3%",
    backgroundColor: colors.white,
    borderRadius: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },

  pressed: {
    opacity: 0.85,
  },

  imagePlaceholder: {
    height: 125,
    backgroundColor: "#E9EDE8",
    justifyContent: "center",
    alignItems: "center",
  },

  imageIcon: {
    fontSize: 32,
    color: colors.primary,
  },

  imageLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 4,
  },

  details: {
    padding: 11,
  },

  price: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.primary,
    marginBottom: 5,
  },

  title: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 18,
    minHeight: 36,
  },

  category: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 9,
  },

  location: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 10,
  },

  condition: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: "700",
    textTransform: "capitalize",
    marginLeft: 4,
  },
});