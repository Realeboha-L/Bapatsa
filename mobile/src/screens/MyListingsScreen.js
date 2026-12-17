
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import {
  getMyListings,
  publishListing,
  archiveListing,
} from "../services/listingService";
import { formatListingPrice } from "../components/ListingCard";
import { colors } from "../theme/colors";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Drafts", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Sold", value: "sold" },
  { label: "Archived", value: "archived" },
];

export default function MyListingsScreen({ navigation }) {
  const { token } = useAuth();

  const [filter, setFilter] = useState("");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadListings = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = filter ? { status: filter } : {};
      const result = await getMyListings(token, params);

      setListings(result.listings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your listings."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, filter]);

  useFocusEffect(
    useCallback(() => {
      loadListings();
    }, [loadListings])
  );

  const handlePublish = (listingId) => {
    Alert.alert(
      "Publish listing",
      "This will make your listing visible to everyone browsing Bapatsa.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Publish",
          onPress: async () => {
            try {
              await publishListing(token, listingId);
              await loadListings(true);
              Alert.alert("Published", "Your listing is now active.");
            } catch (err) {
              Alert.alert(
                "Unable to publish",
                err.response?.data?.message || "Please try again."
              );
            }
          },
        },
      ]
    );
  };

  const handleArchive = (listingId) => {
    Alert.alert(
      "Archive listing",
      "This listing will no longer appear in public browsing.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          style: "destructive",
          onPress: async () => {
            try {
              await archiveListing(token, listingId);
              await loadListings(true);
            } catch (err) {
              Alert.alert(
                "Unable to archive",
                err.response?.data?.message || "Please try again."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.heading}>My listings</Text>
          <Text style={styles.subtitle}>
            Manage your marketplace activity.
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((item) => (
          <TouchableOpacity
            key={item.value || "all"}
            onPress={() => setFilter(item.value)}
            style={[
              styles.filterChip,
              filter === item.value && styles.filterChipSelected,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.value && styles.filterTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
            tintColor={colors.primary}
          />
        }
      >
        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateText}>Loading your listings...</Text>
          </View>
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.stateText}>{error}</Text>
            <TouchableOpacity onPress={() => loadListings()}>
              <Text style={styles.retry}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : listings.length === 0 ? (
          <View style={styles.state}>
            <Text style={styles.emptyIcon}>▧</Text>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.stateText}>
              {filter
                ? `You don't have any ${filter} listings.`
                : "Your listings will appear here when you create them."}
            </Text>
          </View>
        ) : (
          listings.map((listing) => (
            <View key={listing.listing_id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {listing.title}
                  </Text>
                  <Text style={styles.cardPrice}>
                    {formatListingPrice(
                      listing.price,
                      listing.currency_code
                    )}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {listing.district?.district_name} ·{" "}
                    {listing.category?.category_name}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    listing.listing_status === "active" &&
                      styles.activeBadge,
                    listing.listing_status === "draft" &&
                      styles.draftBadge,
                  ]}
                >
                  <Text style={styles.statusText}>
                    {listing.listing_status}
                  </Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                {listing.listing_status === "draft" && (
                  <TouchableOpacity
                    style={styles.publishButton}
                    onPress={() => handlePublish(listing.listing_id)}
                  >
                    <Text style={styles.publishText}>Publish</Text>
                  </TouchableOpacity>
                )}

                {listing.listing_status === "active" && (
                  <TouchableOpacity
                    style={styles.archiveButton}
                    onPress={() => handleArchive(listing.listing_id)}
                  >
                    <Text style={styles.archiveText}>Archive</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 17,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  backText: {
    color: colors.primary,
    fontSize: 29,
    lineHeight: 33,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  filters: {
    paddingHorizontal: 17,
    paddingBottom: 13,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  filterTextSelected: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: 17,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    padding: 15,
    marginBottom: 11,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardInfo: {
    flex: 1,
    paddingRight: 10,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  cardPrice: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "900",
    marginTop: 6,
  },
  cardMeta: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },
  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EEEEEA",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  activeBadge: {
    backgroundColor: colors.primaryLight,
  },
  draftBadge: {
    backgroundColor: colors.accentLight,
  },
  statusText: {
    color: colors.text,
    fontSize: 9,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  publishButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  publishText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "800",
  },
  archiveButton: {
    backgroundColor: colors.dangerLight,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  archiveText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: "800",
  },
  state: {
    alignItems: "center",
    justifyContent: "center",
    padding: 35,
  },
  stateText: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },
  emptyIcon: {
    color: colors.primary,
    fontSize: 40,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 10,
  },
  retry: {
    color: colors.primary,
    fontWeight: "800",
    marginTop: 12,
  },
});