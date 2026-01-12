import { HORIZONTAL_PADDING } from "@/constants/styles";
import { useFavourites } from "@/context/FavouritesContext";
import { Goon } from "@/data";
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Linking,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, useTheme } from "react-native-paper";

export default function FavouritesScreen() {
  const { colors } = useTheme();
  const { favourites, removeFavourite } = useFavourites();

  const renderGoonItem = ({ item }: { item: Goon }) => (
    <View style={styles.goonCard}>
      <View style={styles.goonHeader}>
        <View style={styles.avatarContainer}>
          <Feather name="user" size={32} color="#999" />
        </View>
        <View style={styles.goonInfo}>
          <Text style={styles.goonName}>{item.name}</Text>
          <Text style={styles.goonSpecialty}>{item.specialty}</Text>
        </View>
        <TouchableOpacity
          onPress={() => removeFavourite(item.id)}
          style={styles.removeButton}
        >
          <Feather name="trash-2" size={20} color="#FF4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.goonFooter}>
        <Text style={styles.goonPrice}>KES {item.price}</Text>
        <TouchableOpacity
          style={styles.hireButton}
          onPress={() => Linking.openURL(item.socialMediaUrl)}
        >
          <Text style={styles.hireButtonText}>Hire</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favourites</Text>
      </View>

      {favourites.length > 0 ? (
        <FlatList
          data={favourites}
          renderItem={renderGoonItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Feather name="heart" size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No favourites yet.</Text>
          <Text style={styles.emptyStateSubtext}>
            Swipe right on goons to add them here.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  listContent: {
    padding: HORIZONTAL_PADDING,
    paddingTop: 20,
    gap: 16,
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
  removeButton: {
    padding: 8,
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
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
  },
  hireButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    opacity: 0.8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    opacity: 0.8,
  },
});
