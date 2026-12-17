
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import CategorySelector from "../components/CategorySelector";
import DistrictSelector from "../components/DistrictSelector";
import ListingCard from "../components/ListingCard";
import { getListings } from "../services/listingService";
import { colors } from "../theme/colors";

export default function MarketplaceHomeScreen({ navigation }) {
  const { user } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [districtModalVisible, setDistrictModalVisible] = useState(false);

  const [search, setSearch] = useState("");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);

  const loadListings = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = {};

      if (selectedCategory) {
        params.category_id = selectedCategory.category_id;
      }

      if (selectedDistrict) {
        params.district_id = selectedDistrict.district_id;
      }

      if (search.trim()) {
        params.q = search.trim();
      }

      const result = await getListings(params);

      setListings(result.listings || []);
      setTotal(result.pagination?.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load listings. Check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, selectedDistrict, search]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setCategoryModalVisible(false);
  };

  const handleDistrictSelect = (district) => {
    setSelectedDistrict(district);
    setDistrictModalVisible(false);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedDistrict(null);
    setSearch("");
  };

  const openListing = (listing) => {
    navigation.navigate("ListingDetails", {
      listingId: listing.listing_id,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>BAPATSA</Text>
            <Text style={styles.tagline}>
              Your marketplace, your community.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.accountButton}
            onPress={() => navigation.navigate(user ? "Account" : "Login")}
          >
            <Text style={styles.accountButtonText}>
              {user ? "Account" : "Sign in"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>
            Discover something good.
          </Text>
          <Text style={styles.welcomeSubtitle}>
            Buy, sell and find services across Lesotho.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products and services..."
            placeholderTextColor={colors.placeholder}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filtersSection}>
          <Text style={styles.sectionTitle}>Explore marketplace</Text>

          <TouchableOpacity
            style={styles.filterCard}
            onPress={() => setCategoryModalVisible(true)}
            activeOpacity={0.75}
          >
            <View style={styles.filterIcon}>
              <Text style={styles.filterEmoji}>▦</Text>
            </View>
            <View style={styles.filterTextContainer}>
              <Text style={styles.filterLabel}>Category</Text>
              <Text style={styles.filterValue}>
                {selectedCategory?.category_name || "All categories"}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.filterCard}
            onPress={() => setDistrictModalVisible(true)}
            activeOpacity={0.75}
          >
            <View style={styles.filterIcon}>
              <Text style={styles.filterEmoji}>⌖</Text>
            </View>
            <View style={styles.filterTextContainer}>
              <Text style={styles.filterLabel}>Location</Text>
              <Text style={styles.filterValue}>
                {selectedDistrict?.district_name || "All districts"}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {(selectedCategory || selectedDistrict || search) && (
            <TouchableOpacity
              onPress={clearFilters}
              style={styles.clearFilters}
            >
              <Text style={styles.clearFiltersText}>Clear filters</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.listingsSection}>
          <View style={styles.listingsHeader}>
            <View>
              <Text style={styles.sectionTitle}>Explore listings</Text>
              <Text style={styles.listingsSubtitle}>
                {total} {total === 1 ? "listing" : "listings"} available
              </Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.stateContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.stateText}>Finding listings...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Couldn't load listings</Text>
              <Text style={styles.emptyDescription}>{error}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => loadListings()}
              >
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : listings.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>⌕</Text>
              <Text style={styles.emptyTitle}>
                No listings found
              </Text>
              <Text style={styles.emptyDescription}>
                Try another search or change your filters. New listings
                will appear here as people start selling.
              </Text>
              {(selectedCategory || selectedDistrict || search) && (
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={clearFilters}
                >
                  <Text style={styles.retryText}>Clear filters</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.listingsGrid}>
              {listings.map((listing) => (
                <ListingCard
                  key={listing.listing_id}
                  listing={listing}
                  onPress={() => openListing(listing)}
                />
              ))}
            </View>
          )}
        </View>

        <Text style={styles.footer}>
          Bapatsa · Connecting communities across Lesotho
        </Text>
      </ScrollView>

      <Modal
        visible={categoryModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setCategoryModalVisible(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Choose a category</Text>
                <Text style={styles.modalSubtitle}>
                  Browse products and services.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCategoryModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.selectorContainer}>
              <CategorySelector onSelect={handleCategorySelect} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={districtModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setDistrictModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setDistrictModalVisible(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Choose a location</Text>
                <Text style={styles.modalSubtitle}>
                  Select a district in Lesotho.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setDistrictModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.selectorContainer}>
              <DistrictSelector
                value={selectedDistrict}
                onSelect={handleDistrictSelect}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  logo: {
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: 2,
    color: colors.primary,
  },
  tagline: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  accountButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 9,
    minHeight: 42,
    justifyContent: "center",
  },
  accountButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "700",
  },
  welcomeSection: {
    marginBottom: 18,
  },
  welcomeTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 5,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  searchBox: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    marginBottom: 22,
  },
  searchIcon: {
    fontSize: 24,
    color: colors.primary,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 12,
  },
  clearSearch: {
    color: colors.textSecondary,
    fontSize: 17,
    padding: 5,
  },
  filtersSection: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
  },
  filterCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 13,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 65,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  filterEmoji: {
    fontSize: 22,
    color: colors.primary,
  },
  filterTextContainer: {
    flex: 1,
  },
  filterLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginBottom: 3,
  },
  filterValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  chevron: {
    color: colors.primary,
    fontSize: 25,
    paddingHorizontal: 5,
  },
  clearFilters: {
    alignSelf: "flex-end",
    paddingVertical: 5,
  },
  clearFiltersText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  listingsSection: {
    marginTop: 2,
  },
  listingsHeader: {
    marginBottom: 10,
  },
  listingsSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: -7,
  },
  listingsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  stateContainer: {
    padding: 35,
    alignItems: "center",
  },
  stateText: {
    marginTop: 10,
    color: colors.textSecondary,
    fontSize: 13,
  },
  emptyState: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    fontSize: 35,
    color: colors.primary,
    marginBottom: 8,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  retryButton: {
    backgroundColor: colors.primaryLight,
    borderRadius: 9,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 15,
  },
  retryText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
  },
  footer: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 25,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    height: "78%",
    backgroundColor: colors.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 15,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.text,
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  selectorContainer: {
    flex: 1,
  },
});