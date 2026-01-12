import { fetchGoons, fetchSpecialties, getImageUrl } from "@/api";
import { HORIZONTAL_PADDING } from "@/constants/styles";
import {
  ApiGoon,
  Goon,
  Specialty,
  goons as staticGoons,
  specialties as staticSpecialties,
} from "@/data";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Card, Text, useTheme } from "react-native-paper";

// Helper function to normalize API goon to match legacy Goon interface
function normalizeGoon(apiGoon: ApiGoon): Goon {
  return {
    id: apiGoon.documentId,
    name: apiGoon.name,
    specialty: apiGoon.specialty.name,
    rating: apiGoon.rating,
    price: apiGoon.price,
    image: getImageUrl(apiGoon.image.url),
    gender: apiGoon.gender,
    bodyType: apiGoon.bodyType,
    tools: apiGoon.tools.map((t) => t.documentId.toString()),
    socialMediaUrl: apiGoon.socialMediaUrl,
    bio: apiGoon.bio,
    reviews: apiGoon.reviews.map((r) => ({
      id: r.documentId,
      author: r.author,
      rating: r.rating,
      comment: r.comment,
      date: r.date,
    })),
    previousWorks: apiGoon.previousWorks.map((pw) => ({
      id: pw.documentId,
      title: pw.title,
      description: pw.description,
      image: "", // API doesn't include image for previous works
    })),
  };
}

export default function GoonsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(
    (params.specialty as string) || null
  );
  const [selectedGender, setSelectedGender] = useState<string | null>(
    (params.gender as string) || null
  );
  const [selectedBodyType, setSelectedBodyType] = useState<string | null>(
    (params.bodyType as string) || null
  );
  const [selectedTools, setSelectedTools] = useState<string[]>(
    params.tools ? (params.tools as string).split(",") : []
  );
  const [allGoons, setAllGoons] = useState<Goon[]>([]);
  const [specialtiesList, setSpecialtiesList] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch all goons from API
  const loadGoons = React.useCallback(async () => {
    try {
      const apiGoons = await fetchGoons();
      const normalizedGoons = apiGoons.map(normalizeGoon);
      setAllGoons(normalizedGoons);
    } catch (err) {
      console.error("Failed to fetch goons:", err);
      // Keep using static data on error if empty
      setAllGoons((current) => {
        if (current.length === 0) {
          return staticGoons;
        }
        return current;
      });
    }
  }, []);

  // Fetch specialties from API
  const loadSpecialties = React.useCallback(async () => {
    try {
      const apiSpecialties = await fetchSpecialties();
      setSpecialtiesList(apiSpecialties);
    } catch (err) {
      console.error("Failed to fetch specialties:", err);
      // Fallback to static specialties if fetch fails
      // We need to map LegacySpecialty to Specialty (roughly)
      const mappedStatic: Specialty[] = staticSpecialties.map((s) => ({
        id: parseInt(s.id),
        documentId: s.id,
        name: s.name,
        icon: s.icon,
        createdAt: "",
        updatedAt: "",
        publishedAt: "",
      }));
      setSpecialtiesList(mappedStatic);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    Promise.all([loadGoons(), loadSpecialties()]).finally(() =>
      setLoading(false)
    );
  }, [loadGoons, loadSpecialties]);

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadGoons(), loadSpecialties()]);
    setRefreshing(false);
  };

  // Filter goons client-side
  const filteredGoons = React.useMemo(() => {
    return allGoons.filter((goon) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = goon.name.toLowerCase().includes(query);
        const matchesBio = goon.bio.toLowerCase().includes(query);
        const matchesSpecialty = goon.specialty.toLowerCase().includes(query);

        if (!matchesName && !matchesBio && !matchesSpecialty) {
          return false;
        }
      }

      // Specialty filter
      if (selectedSpecialty && goon.specialty !== selectedSpecialty) {
        return false;
      }

      // Gender filter
      if (selectedGender && goon.gender !== selectedGender) {
        return false;
      }

      // Body Type filter
      if (selectedBodyType && goon.bodyType !== selectedBodyType) {
        return false;
      }

      // Tools filter
      if (selectedTools.length > 0) {
        const hasAllTools = selectedTools.every((toolId) =>
          goon.tools.includes(toolId)
        );
        if (!hasAllTools) {
          return false;
        }
      }

      return true;
    });
  }, [
    allGoons,
    searchQuery,
    selectedSpecialty,
    selectedGender,
    selectedBodyType,
    selectedTools,
  ]);

  // Set initial filters from params
  useEffect(() => {
    setSelectedSpecialty((params.specialty as string) || null);
    setSelectedGender((params.gender as string) || null);
    setSelectedBodyType((params.bodyType as string) || null);
    setSelectedTools(params.tools ? (params.tools as string).split(",") : []);
  }, [params.specialty, params.gender, params.bodyType, params.tools]);

  const renderGoonItem = ({ item }: { item: Goon }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() =>
        router.push({
          pathname: "/goon/[id]",
          params: { id: item.id, initialData: JSON.stringify(item) },
        })
      }
    >
      <Card style={styles.goonCard}>
        <View style={styles.goonHeader}>
          <View style={styles.avatarContainer}>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={{ width: "100%", height: "100%", borderRadius: 25 }}
                contentFit="cover"
              />
            ) : (
              <Feather name="user" size={32} color="#999" />
            )}
          </View>
          <View style={styles.goonInfo}>
            <Text style={styles.goonName}>{item.name}</Text>
            <Text style={styles.goonSpecialty}>{item.specialty}</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Feather name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        <Text style={styles.goonBio} numberOfLines={2}>
          {item.bio}
        </Text>

        <View style={styles.goonFooter}>
          <Text style={styles.goonPrice}>KES {item.price}</Text>
          <TouchableOpacity
            style={[styles.hireButton, { backgroundColor: colors.primary }]}
            onPress={() => {
              if (item.socialMediaUrl) {
                Linking.openURL(item.socialMediaUrl);
              }
            }}
          >
            <Text style={[styles.hireButtonText, { color: colors.onPrimary }]}>
              Hire
            </Text>
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );

  // Show loading state
  if (loading) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color="#9C27B0" />
        <Text style={{ marginTop: 16 }}>Loading goons...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>All Goons</Text>

        {/* Search Bar */}
        <View
          style={[styles.searchContainer, { backgroundColor: colors.surface }]}
        >
          <Feather
            name="search"
            size={20}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search goons..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Feather name="x" size={18} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedSpecialty === null &&
                selectedGender === null &&
                selectedBodyType === null &&
                selectedTools.length === 0 &&
                styles.activeFilterChip,
            ]}
            onPress={() => {
              // Clear all filters
              setSelectedSpecialty(null);
              setSelectedGender(null);
              setSelectedBodyType(null);
              setSelectedTools([]);
              // Clear params
              router.setParams({
                specialty: "",
                gender: "",
                bodyType: "",
                tools: "",
                quantity: "",
              });
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedSpecialty === null &&
                  selectedGender === null &&
                  selectedBodyType === null &&
                  selectedTools.length === 0 &&
                  styles.activeFilterChipText,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          {specialtiesList.map((specialty) => (
            <TouchableOpacity
              key={specialty.id}
              style={[
                styles.filterChip,
                selectedSpecialty === specialty.name && styles.activeFilterChip,
              ]}
              onPress={() =>
                setSelectedSpecialty(
                  selectedSpecialty === specialty.name ? null : specialty.name
                )
              }
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedSpecialty === specialty.name &&
                    styles.activeFilterChipText,
                ]}
              >
                {specialty.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredGoons}
        renderItem={renderGoonItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="search" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No goons found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filtersContainer: {
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "transparent",
  },
  activeFilterChip: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  filterChipText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeFilterChipText: {
    color: "#fff",
  },
  listContent: {
    padding: HORIZONTAL_PADDING,
    paddingTop: 20,
    gap: 16,
    paddingBottom: 100, // Extra padding for tab bar
  },
  goonCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  goonHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  goonInfo: {
    flex: 1,
  },
  goonName: {
    fontSize: 18,
    fontWeight: "600",
  },
  goonSpecialty: {
    fontSize: 14,
    opacity: 0.8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF9E6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontWeight: "600",
    color: "#000",
  },
  goonBio: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 16,
    lineHeight: 20,
  },
  goonFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  goonPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
  hireButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
  },
  hireButtonText: {
    fontWeight: "600",
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    opacity: 0.8,
  },
});
