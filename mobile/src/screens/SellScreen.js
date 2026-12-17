
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";
import CategorySelector from "../components/CategorySelector";
import DistrictSelector from "../components/DistrictSelector";
import FormField from "../components/FormField";
import PrimaryButton from "../components/PrimaryButton";
import { createListing, publishListing } from "../services/listingService";
import { colors } from "../theme/colors";

const CONDITIONS = [
  { label: "New", value: "new" },
  { label: "Like new", value: "like_new" },
  { label: "Used", value: "used" },
  { label: "Refurbished", value: "refurbished" },
];

export default function SellScreen({ navigation }) {
  const { user, token } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [condition, setCondition] = useState("used");

  const [category, setCategory] = useState(null);
  const [district, setDistrict] = useState(null);

  const [categoryModal, setCategoryModal] = useState(false);
  const [districtModal, setDistrictModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [pendingListingId, setPendingListingId] = useState(null);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setLocation("");
    setCondition("used");
    setCategory(null);
    setDistrict(null);
  };

  const handleCreate = async (publishNow) => {
    if (!user || !token) {
      navigation.navigate("Login");
      return;
    }

    if (
      !title.trim() ||
      !description.trim() ||
      !price.trim() ||
      !category ||
      !district
    ) {
      Alert.alert(
        "Complete your listing",
        "Please provide a title, description, price, category and district."
      );
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      Alert.alert("Invalid price", "Enter a valid price.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await createListing(token, {
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        currency_code: "LSL",
        category_id: category.category_id,
        district_id: district.district_id,
        item_condition: condition,
        location_description: location.trim() || null,
      });

      const listingId = result.listing.listing_id;

      if (publishNow) {
        await publishListing(token, listingId);
      }

      setPendingListingId(null);
      resetForm();

      Alert.alert(
        publishNow ? "Listing published" : "Draft saved",
        publishNow
          ? "Your listing is now visible in the Bapatsa marketplace."
          : "Your listing has been saved. You can publish it from My Listings.",
        [
          {
            text: "View my listings",
            onPress: () => {
              navigation.getParent()?.navigate("MyListings");
            },
          },
          {
            text: "Create another",
            onPress: () => {},
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Unable to save listing",
        error.response?.data?.message ||
          error.message ||
          "Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.guestContainer}>
          <Text style={styles.guestIcon}>＋</Text>
          <Text style={styles.heading}>Start selling on Bapatsa</Text>
          <Text style={styles.subtitle}>
            Sign in to create listings and reach buyers across Lesotho.
          </Text>
          <PrimaryButton
            title="Sign in to continue"
            onPress={() => navigation.navigate("Login")}
          />
          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate("Register")}
          >
            <Text style={styles.registerText}>
              Don't have an account? Create one
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>Create a listing</Text>
            <Text style={styles.subtitle}>
              Give your item or service a place in the marketplace.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.getParent()?.navigate("MyListings")}
          >
            <Text style={styles.myListingsLink}>My listings</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionHeading}>What are you offering?</Text>

        <FormField
          label="Listing title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Samsung Galaxy A54"
          autoCapitalize="sentences"
        />

        <FormField
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Describe your product or service..."
          autoCapitalize="sentences"
        />

        <FormField
          label="Price (LSL)"
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 4500"
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={styles.selectorButton}
          onPress={() => setCategoryModal(true)}
        >
          <Text style={category ? styles.selectorValue : styles.selectorPlaceholder}>
            {category?.category_name || "Choose a category"}
          </Text>
          <Text style={styles.selectorArrow}>›</Text>
        </TouchableOpacity>

        <Text style={styles.label}>District</Text>
        <TouchableOpacity
          style={styles.selectorButton}
          onPress={() => setDistrictModal(true)}
        >
          <Text style={district ? styles.selectorValue : styles.selectorPlaceholder}>
            {district?.district_name || "Choose a district"}
          </Text>
          <Text style={styles.selectorArrow}>›</Text>
        </TouchableOpacity>

        <FormField
          label="More specific location (optional)"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Maseru West"
          autoCapitalize="words"
        />

        <Text style={styles.label}>Condition</Text>
        <View style={styles.conditionOptions}>
          {CONDITIONS.map((item) => {
            const selected = condition === item.value;

            return (
              <TouchableOpacity
                key={item.value}
                onPress={() => setCondition(item.value)}
                style={[
                  styles.conditionChip,
                  selected && styles.conditionChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.conditionText,
                    selected && styles.conditionTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.imageNotice}>
          <Text style={styles.imageNoticeTitle}>Photos</Text>
          <Text style={styles.imageNoticeText}>
            Image upload will be added once Bapatsa's image storage is
            configured. For now, you can create and publish a text listing.
          </Text>
        </View>

        <PrimaryButton
          title="Publish listing"
          onPress={() => handleCreate(true)}
          loading={submitting}
          disabled={submitting}
        />

        <TouchableOpacity
          style={styles.saveDraftButton}
          disabled={submitting}
          onPress={() => handleCreate(false)}
        >
          <Text style={styles.saveDraftText}>Save as draft</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={categoryModal}
        animationType="slide"
        transparent
        onRequestClose={() => setCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setCategoryModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose a category</Text>
              <TouchableOpacity onPress={() => setCategoryModal(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              <CategorySelector
                onSelect={(value) => {
                  setCategory(value);
                  setCategoryModal(false);
                }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={districtModal}
        animationType="slide"
        transparent
        onRequestClose={() => setDistrictModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setDistrictModal(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose a district</Text>
              <TouchableOpacity onPress={() => setDistrictModal(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              <DistrictSelector
                value={district}
                onSelect={(value) => {
                  setDistrict(value);
                  setDistrictModal(false);
                }}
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
    padding: 19,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 25,
  },
  heading: {
    color: colors.text,
    fontSize: 23,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    maxWidth: 250,
  },
  myListingsLink: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
    paddingTop: 7,
  },
  sectionHeading: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 17,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  selectorButton: {
    minHeight: 54,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  selectorValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  selectorPlaceholder: {
    color: colors.placeholder,
    fontSize: 14,
  },
  selectorArrow: {
    color: colors.primary,
    fontSize: 24,
  },
  conditionOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  conditionChip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginRight: 7,
    marginBottom: 8,
  },
  conditionChipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  conditionText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  conditionTextSelected: {
    color: colors.primary,
    fontWeight: "800",
  },
  imageNotice: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.accentLight,
    marginBottom: 15,
  },
  imageNoticeTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 5,
  },
  imageNoticeText: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
  },
  saveDraftButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    marginTop: 9,
  },
  saveDraftText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
  },
  guestContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
  },
  guestIcon: {
    fontSize: 55,
    color: colors.primary,
    textAlign: "center",
    marginBottom: 15,
  },
  registerLink: {
    alignItems: "center",
    padding: 15,
  },
  registerText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 12,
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
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  closeText: {
    color: colors.text,
    fontSize: 19,
    padding: 5,
  },
});