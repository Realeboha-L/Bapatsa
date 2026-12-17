
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getListingDetails } from "../services/listingService";
import { formatListingPrice } from "../components/ListingCard";
import { colors } from "../theme/colors";

export default function ListingDetailScreen({ route, navigation }) {
  const { listingId } = route.params;

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadListing() {
      try {
        setLoading(true);
        setError("");

        const result = await getListingDetails(listingId);

        if (mounted) {
          setListing(result);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load this listing."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadListing();

    return () => {
      mounted = false;
    };
  }, [listingId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Loading listing...</Text>
      </SafeAreaView>
    );
  }

  if (error || !listing) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorTitle}>Listing unavailable</Text>
        <Text style={styles.muted}>
          {error || "This listing could not be found."}
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backCircle}
          >
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Listing details</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageIcon}>▧</Text>
          <Text style={styles.imageText}>
            Photos will appear here
          </Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.price}>
            {formatListingPrice(
              listing.price,
              listing.currency_code
            )}
          </Text>

          <Text style={styles.title}>{listing.title}</Text>

          <Text style={styles.location}>
            ⌖ {listing.district?.district_name}
            {listing.location_description
              ? ` · ${listing.location_description}`
              : ""}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {listing.description}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Listing information</Text>

          <InfoRow
            label="Category"
            value={listing.category?.category_name}
          />
          <InfoRow
            label="Condition"
            value={
              listing.item_condition
                ? listing.item_condition.replace("_", " ")
                : "Not specified"
            }
          />
          <InfoRow
            label="District"
            value={listing.district?.district_name}
          />

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Seller</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatar}>
              <Text style={styles.sellerInitial}>
                {listing.seller?.full_name?.charAt(0)?.toUpperCase() || "S"}
              </Text>
            </View>
            <View>
              <Text style={styles.sellerName}>
                {listing.seller?.full_name || "Bapatsa seller"}
              </Text>
              <Text style={styles.sellerCaption}>
                Bapatsa marketplace seller
              </Text>
            </View>
          </View>

          <Text style={styles.notice}>
            Contact and transaction features will be added in a
            later stage. Always arrange purchases safely.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>
        {value || "Not specified"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  muted: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 10,
    textAlign: "center",
  },
  errorTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "800",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    color: colors.primary,
    fontSize: 30,
    lineHeight: 34,
  },
  topTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  imagePlaceholder: {
    height: 250,
    backgroundColor: "#E9EDE8",
    justifyContent: "center",
    alignItems: "center",
  },
  imageIcon: {
    fontSize: 48,
    color: colors.primary,
  },
  imageText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 7,
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  price: {
    fontSize: 25,
    fontWeight: "900",
    color: colors.primary,
  },
  title: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 8,
  },
  location: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 9,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 12,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  infoValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
    maxWidth: "60%",
    textAlign: "right",
  },
  sellerCard: {
    backgroundColor: colors.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  sellerAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sellerInitial: {
    color: colors.primary,
    fontWeight: "900",
    fontSize: 18,
  },
  sellerName: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 14,
  },
  sellerCaption: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 20,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 20,
  },
  backButtonText: {
    color: colors.white,
    fontWeight: "800",
  },
});