import { Feather, Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  RefreshControl,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { Text, useTheme } from "react-native-paper";
import Animated, {
  Extrapolate,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useFavourites } from "@/context/FavouritesContext";

import { fetchGoons, getImageUrl } from "@/api";
import { ApiGoon, Goon, goons as staticGoons } from "@/data";

const { width, height } = Dimensions.get("window");
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = height * 0.6;
const SWIPE_THRESHOLD = width * 0.25;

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

export default function HomeScreen() {
  const { colors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [goons, setGoons] = useState<Goon[]>(staticGoons);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeGoon = goons[currentIndex];
  const nextGoon = goons[currentIndex + 1];

  // Fetch goons from API
  const loadGoons = async () => {
    try {
      setError(null);
      const apiGoons = await fetchGoons();
      const normalizedGoons = apiGoons.map(normalizeGoon);
      setGoons(normalizedGoons);
    } catch (err) {
      console.error("Failed to fetch goons:", err);
      setError("Failed to load goons. Using cached data.");
      // Keep using static data on error
    }
  };

  // Load goons on mount
  useEffect(() => {
    setLoading(true);
    loadGoons().finally(() => setLoading(false));
  }, []);

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadGoons();
    setRefreshing(false);
  };

  const handleSwipeComplete = (direction: "left" | "right") => {
    if (direction === "right") {
      // Hire logic (open URL)
      if (activeGoon && activeGoon.socialMediaUrl) {
        Linking.openURL(activeGoon.socialMediaUrl);
      }
    } else {
      // Pass logic
    }
    setCurrentIndex((prev) => prev + 1);
  };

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

  if (currentIndex >= goons.length) {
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
        <Text style={styles.noMoreText}>No more goons available!</Text>
        <TouchableOpacity
          onPress={() => setCurrentIndex(0)}
          style={styles.resetButton}
        >
          <Text style={styles.resetButtonText}>Start Over</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Animated.ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Goon Co.</Text>
            <View style={styles.locationContainer}>
              <Text style={styles.locationText}>
                Enjoy the convenience of freelance goons.
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.iconButton}>
            <Feather name="search" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.cardsContainer}>
          {nextGoon && (
            <View style={[styles.cardContainer, styles.nextCardContainer]}>
              <GoonCard goon={nextGoon} />
            </View>
          )}
          {activeGoon && (
            <SwipeableCard
              key={activeGoon.id}
              goon={activeGoon}
              onSwipeComplete={handleSwipeComplete}
            />
          )}
        </View>

        {/* Swipe Instructions */}
        {activeGoon && (
          <View style={styles.instructionsContainer}>
            <View style={styles.instructionItem}>
              <Feather name="arrow-left" size={20} color="#666" />
              <Text style={styles.instructionText}>Pass</Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionText}>Hire</Text>
              <Feather name="arrow-right" size={20} color="#666" />
            </View>
          </View>
        )}
      </Animated.ScrollView>
    </GestureHandlerRootView>
  );
}

function SwipeableCard({
  goon,
  onSwipeComplete,
}: {
  goon: Goon;
  onSwipeComplete: (direction: "left" | "right") => void;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      rotate.value = interpolate(
        event.translationX,
        [-width / 2, width / 2],
        [-15, 15],
        Extrapolate.CLAMP
      );
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? "right" : "left";
        translateX.value = withSpring(
          direction === "right" ? width * 1.5 : -width * 1.5
        );
        runOnJS(onSwipeComplete)(direction);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate.value}deg` },
      ],
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.cardContainer, animatedStyle]}>
        <GoonCard goon={goon} />
      </Animated.View>
    </GestureDetector>
  );
}

function GoonCard({ goon }: { goon: Goon }) {
  const router = useRouter();
  const { isFavourite, addFavourite, removeFavourite } = useFavourites();
  const isFav = isFavourite(goon.id);
  const { colors } = useTheme();

  const toggleFavourite = () => {
    if (isFav) {
      removeFavourite(goon.id);
    } else {
      addFavourite(goon);
    }
  };

  return (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/goon/[id]",
          params: { id: goon.id, initialData: JSON.stringify(goon) },
        })
      }
      activeOpacity={1}
      style={[styles.card, { backgroundColor: colors.surface }]}
    >
      {/* Full Background Image */}
      {goon.image ? (
        <Image
          source={{ uri: goon.image }}
          style={styles.cardImage}
          contentFit="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Feather name="user" size={120} color="#ccc" />
        </View>
      )}

      {/* Favourite Button */}
      <TouchableOpacity
        style={styles.cardFavouriteButton}
        onPress={toggleFavourite}
      >
        <Ionicons
          name={isFav ? "heart" : "heart-outline"}
          size={24}
          color={isFav ? "#FF4081" : "#fff"}
        />
      </TouchableOpacity>

      {/* Glassmorphism Overlay */}
      <BlurView intensity={80} tint="dark" style={styles.glassOverlay}>
        {goon.socialMediaUrl && (
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: "#4CAF50",
                  marginRight: 0,
                },
              ]}
            />
          </View>
        )}

        <Text style={styles.cardName}>{goon.name}</Text>

        <View style={styles.metaContainer}>
          <View style={styles.ratingContainer}>
            <Feather name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{goon.rating}</Text>
          </View>
          <Text style={styles.priceText}>KES {goon.price}</Text>
        </View>

        <View style={styles.tagsContainer}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{goon.specialty}</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{goon.gender}</Text>
          </View>
        </View>
      </BlurView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardImage: {
    width: "100%",
    height: "100%",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    opacity: 0.8,
    fontSize: 14,
  },
  iconButton: {
    padding: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
  },
  cardsContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    marginVertical: 10,
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: "absolute",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  nextCardContainer: {
    transform: [{ scale: 0.95 }, { translateY: 10 }],
    zIndex: -1,
  },
  card: {
    flex: 1,
    borderRadius: 30, // More rounded corners
    overflow: "hidden",
  },
  imagePlaceholder: {
    flex: 1, // Take up full space
    justifyContent: "center",
    alignItems: "center",
  },
  glassOverlay: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 24,
    overflow: "hidden",
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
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
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  cardName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 12,
  },
  cardLocationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  locationIconBg: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#9C27B0", // Purple
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  cardLocationText: {
    color: "#ccc",
    fontSize: 14,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tagText: {
    color: "#fff",
    fontSize: 12,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 40,
    gap: 30,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  passButton: {
    backgroundColor: "#fff",
  },
  favouriteButton: {
    backgroundColor: "#9C27B0", // Purple/Pinkish
    width: 50,
    height: 50,
    borderRadius: 25,
    marginTop: 10, // Slight offset
  },
  hireButton: {
    backgroundColor: "#fff",
  },
  noMoreText: {
    fontSize: 20,
    color: "#666",
    marginBottom: 20,
  },
  resetButton: {
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  resetButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  cardFavouriteButton: {
    position: "absolute",
    top: 20,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 25,
  },
  metaContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  priceText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  instructionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 40,
    marginTop: 20,
    opacity: 0.6,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  instructionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
});
