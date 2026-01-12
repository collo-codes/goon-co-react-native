import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from "react-native";

const { width, height } = Dimensions.get("screen");

const SLIDES = [
  {
    id: "1",
    title: "Hire the Best Goons",
    description:
      "Find the perfect goon for your needs. From hecklers to vandals, we have them all.",
    color: "#5B2C6F", // Deep Purple
    icon: null,
  },
  {
    id: "2",
    title: "Swipe to Decide",
    description:
      "Swipe right to view profile and hire. Swipe left to pass. It's that easy to find your match.",
    color: "#C0392B", // Deep Red
    icon: "swipe", // Custom flag for rendering swipe icons
  },
  {
    id: "3",
    title: "Build Your Goon",
    description:
      "Can't find what you're looking for? Use our Goon Builder to customize your perfect goon.",
    color: "#2E86C1", // Strong Blue
    icon: "tool", // Custom flag for builder icon
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      router.replace("/(tabs)");
    }
  };

  const handleSkip = () => {
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={({ item }) => <Slide item={item} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        scrollEventThrottle={32}
      />

      {/* Pagination Dots */}
      <View style={styles.paginationContainer}>
        {SLIDES.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                width: currentIndex === index ? 24 : 8,
                backgroundColor:
                  currentIndex === index ? "#fff" : "rgba(255,255,255,0.5)",
              },
            ]}
          />
        ))}
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        {currentIndex < SLIDES.length - 1 ? (
          <>
            <TouchableOpacity onPress={handleSkip}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={styles.getStartedButton}
            onPress={handleNext}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function Slide({ item }: { item: (typeof SLIDES)[0] }) {
  return (
    <View style={[styles.slide, { backgroundColor: item.color }]}>
      <View style={styles.overlay}>
        <View style={styles.contentContainer}>
          {/* Visual Highlights */}
          {item.icon === "swipe" && (
            <View style={styles.iconRow}>
              <View style={styles.iconContainer}>
                <Feather name="x" size={32} color="#FF4081" />
                <Text style={styles.iconText}>Pass</Text>
              </View>
              <View style={styles.iconDivider} />
              <View style={styles.iconContainer}>
                <Feather name="check" size={32} color="#4CAF50" />
                <Text style={styles.iconText}>Hire</Text>
              </View>
            </View>
          )}

          {item.icon === "tool" && (
            <View style={styles.centerIcon}>
              <Feather name="tool" size={48} color="#fff" />
            </View>
          )}

          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  slide: {
    width,
    height,
    justifyContent: "flex-end",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
    paddingBottom: 150, // Space for footer
  },
  contentContainer: {
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    lineHeight: 24,
  },
  paginationContainer: {
    position: "absolute",
    bottom: 120,
    left: 32,
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    position: "absolute",
    bottom: 50,
    left: 32,
    right: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skipText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  nextButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
  },
  nextButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  getStartedButton: {
    backgroundColor: "#fff",
    width: "100%",
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
  },
  getStartedText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
  },
  iconRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
    gap: 40,
  },
  iconContainer: {
    alignItems: "center",
    gap: 8,
  },
  iconText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  iconDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  centerIcon: {
    alignItems: "center",
    marginBottom: 32,
  },
});
