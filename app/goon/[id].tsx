import { fetchGoons, getImageUrl } from "@/api";
import { PRIMARY_COLOUR } from "@/constants/styles";
import { ApiGoon, Goon, goons as staticGoons } from "@/data";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "react-native-paper";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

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

export default function GoonDetailsScreen() {
  const { id, initialData } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const { colors } = useTheme();

  const [goons, setGoons] = useState<Goon[]>(staticGoons);
  const [apiGoons, setApiGoons] = useState<ApiGoon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const idStr = Array.isArray(id) ? id[0] : id;
  const goon = goons.find((g) => g.id === idStr);
  const apiGoon = apiGoons.find((g) => g.documentId === idStr);

  // Fetch goons from API
  const loadGoons = async () => {
    try {
      const apiGoonsData = await fetchGoons();
      setApiGoons(apiGoonsData);
      const normalizedGoons = apiGoonsData.map(normalizeGoon);
      setGoons(normalizedGoons);
    } catch (err) {
      console.error("Failed to fetch goons:", err);
      // Keep using static data on error
    }
  };

  // Load goons on mount
  useEffect(() => {
    if (initialData) {
      try {
        const parsedGoon = JSON.parse(initialData as string);
        setGoons([parsedGoon]);
        setLoading(false);
        // Still fetch fresh data in background to get latest updates/reviews
        loadGoons();
      } catch (e) {
        console.error("Failed to parse initial data", e);
        setLoading(true);
        loadGoons().finally(() => setLoading(false));
      }
    } else {
      setLoading(true);
      loadGoons().finally(() => setLoading(false));
    }
  }, [initialData]);

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadGoons();
    setRefreshing(false);
  };

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const blurProps = useAnimatedProps(() => {
    const intensity = interpolate(
      scrollY.value,
      [0, 300],
      [0, 50],
      Extrapolation.CLAMP
    );
    return {
      intensity,
    };
  });

  // Animated style for Android overlay
  const overlayStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [0, 300],
      [0, 0.7],
      Extrapolation.CLAMP
    );
    return {
      opacity,
    };
  });

  // Show loading state
  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color="#9C27B0" />
        <Text style={{ marginTop: 16, color: "#fff" }}>
          Loading goon details...
        </Text>
      </View>
    );
  }

  if (!goon) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={{ color: "#fff" }}>Goon not found</Text>
      </View>
    );
  }

  const handleVisitProfile = () => {
    if (goon.socialMediaUrl) {
      Linking.openURL(goon.socialMediaUrl);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Background Image (Fixed) */}
      {goon.image ? (
        <Image
          source={{ uri: goon.image }}
          style={styles.imageBackground}
          contentFit="cover"
          transition={500}
        />
      ) : (
        <View style={styles.imageBackground}>
          <Feather name="user" size={150} color="#ccc" />
        </View>
      )}

      {/* Animated Blur Overlay */}
      {Platform.OS === "ios" ? (
        <AnimatedBlurView
          tint="dark"
          style={StyleSheet.absoluteFill}
          animatedProps={blurProps}
        />
      ) : (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.background },
            overlayStyle,
          ]}
        />
      )}

      {/* Top Navigation (Absolute) */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => router.back()}
        >
          <Feather name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Feather name="more-vertical" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Scrollable Content */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 0 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
          />
        }
      >
        {/* Spacer to push content to bottom */}
        <View style={{ height: SCREEN_HEIGHT / 1.5 }} />

        {/* Combined Content Section */}
        <View
          style={[
            styles.contentContainer,
            { backgroundColor: colors.background },
          ]}
        >
          {/* Goon Info Section */}
          <View style={styles.infoSection}>
            {goon.socialMediaUrl && (
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: goon.socialMediaUrl
                        ? "#4CAF50"
                        : "#9E9E9E",
                      marginRight: 0,
                    },
                  ]}
                />
              </View>
            )}

            <Text style={[styles.nameText, { color: colors.onSurface }]}>
              {goon.name}
            </Text>

            <View style={styles.tagsContainer}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{goon.specialty}</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{goon.bodyType}</Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{goon.gender}</Text>
              </View>
            </View>

            {/* Tools Section */}
            {apiGoon && apiGoon.tools && apiGoon.tools.length > 0 && (
              <View style={styles.toolsSection}>
                <Text style={[styles.toolsTitle, { color: colors.onSurface }]}>
                  Tools
                </Text>
                <View style={styles.toolsContainer}>
                  {apiGoon.tools.map((tool) => (
                    <View key={tool.id} style={styles.toolTag}>
                      <Feather
                        name={tool.icon as any}
                        size={14}
                        color="#9C27B0"
                      />
                      <Text style={styles.toolTagText}>{tool.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <Text
              style={[styles.bioText, { color: colors.onSurfaceVariant }]}
              numberOfLines={3}
            >
              {goon.bio}
            </Text>

            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.visitProfileButton}
                onPress={handleVisitProfile}
              >
                <Text style={styles.visitProfileText}>Visit Profile</Text>
                <Feather name="external-link" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Previous Works & Reviews Section */}
          <View style={styles.detailsSection}>
            <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
              Previous Works
            </Text>
            {goon.previousWorks && goon.previousWorks.length > 0 ? (
              <View style={styles.worksContainer}>
                {goon.previousWorks.map((work) => (
                  <View
                    key={work.id}
                    style={[
                      styles.workCard,
                      { backgroundColor: colors.surfaceVariant },
                    ]}
                  >
                    <Image
                      source={{ uri: work.image }}
                      style={styles.workImage}
                      contentFit="cover"
                    />
                    <View style={styles.workInfo}>
                      <Text
                        style={[styles.workTitle, { color: colors.onSurface }]}
                      >
                        {work.title}
                      </Text>
                      <Text
                        style={[
                          styles.workDescription,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        {work.description}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No previous works listed.</Text>
            )}

            <Text
              style={[
                styles.sectionTitle,
                { marginTop: 30, color: colors.onSurface },
              ]}
            >
              Reviews
            </Text>
            {goon.reviews && goon.reviews.length > 0 ? (
              <View style={styles.reviewsContainer}>
                {goon.reviews.map((review) => (
                  <View
                    key={review.id}
                    style={[
                      styles.reviewCard,
                      { backgroundColor: colors.surfaceVariant },
                    ]}
                  >
                    <View style={styles.reviewHeader}>
                      <Text
                        style={[
                          styles.reviewAuthor,
                          { color: colors.onSurface },
                        ]}
                      >
                        {review.author}
                      </Text>
                      <View style={styles.ratingContainer}>
                        <Feather name="star" size={14} color="#FFD700" />
                        <Text
                          style={[
                            styles.ratingText,
                            { color: colors.onSurface },
                          ]}
                        >
                          {review.rating}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.reviewComment,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      {review.comment}
                    </Text>
                    <Text style={styles.reviewDate}>{review.date}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No reviews yet.</Text>
            )}
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  imageBackground: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  headerRight: {
    flexDirection: "row",
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 30,
    paddingBottom: 50,
    minHeight: SCREEN_HEIGHT,
    width: "100%",
  },
  infoSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.05)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  nameText: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  tag: {
    backgroundColor: "rgba(0,0,0,0.05)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tagText: {
    color: "#666",
    fontSize: 14,
  },
  toolsSection: {
    marginBottom: 20,
  },
  toolsTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  toolsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  toolTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(156, 39, 176, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(156, 39, 176, 0.2)",
  },
  toolTagText: {
    color: "#9C27B0",
    fontSize: 13,
    fontWeight: "500",
  },
  bioText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  visitProfileButton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    backgroundColor: PRIMARY_COLOUR,
  },
  visitProfileText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  detailsSection: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  worksContainer: {
    gap: 16,
  },
  workCard: {
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
  },
  workImage: {
    width: 100,
    height: 100,
  },
  workInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  workTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  workDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  reviewsContainer: {
    gap: 12,
  },
  reviewCard: {
    borderRadius: 16,
    padding: 16,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewAuthor: {
    fontWeight: "bold",
    fontSize: 16,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  reviewComment: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  reviewDate: {
    color: "#999",
    fontSize: 12,
  },
  emptyText: {
    color: "#999",
    fontStyle: "italic",
  },
});
