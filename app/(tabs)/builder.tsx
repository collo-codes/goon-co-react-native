import { fetchGoons, fetchSpecialties, fetchTools } from "@/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { ProgressBar, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type BuilderStep = "gender" | "bodyType" | "specialty" | "tools" | "quantity";

const STEPS: BuilderStep[] = [
  "gender",
  "bodyType",
  "specialty",
  "tools",
  "quantity",
];
const PROGRESS_STEP = 1 / STEPS.length;

export default function BuilderScreen() {
  const { colors, dark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selections, setSelections] = useState<{
    gender?: string;
    bodyType?: string;
    specialty?: string;
    tools: string[];
    quantity: number;
  }>({
    tools: [],
    quantity: 1,
  });
  const [allGoons, setAllGoons] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [tools, setTools] = useState<any[]>([]);
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch all data on mount
  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [goonsData, specialtiesData, toolsData] = await Promise.all([
          fetchGoons(),
          fetchSpecialties(),
          fetchTools(),
        ]);
        setAllGoons(goonsData);
        setSpecialties(specialtiesData);
        setTools(toolsData);
      } catch (error) {
        console.error("Error fetching builder data:", error);
      }
    };
    loadData();
  }, []);

  // Calculate match count when selections change
  React.useEffect(() => {
    // Only calculate if we have at least some selections
    if (!selections.gender && !selections.bodyType && !selections.specialty) {
      setMatchCount(null);
      return;
    }

    setLoading(true);

    // Simulate a small delay for better UX (optional, but feels more "real")
    const timeout = setTimeout(() => {
      const filtered = allGoons.filter((goon) => {
        if (selections.gender && goon.gender !== selections.gender)
          return false;
        if (selections.bodyType && goon.bodyType !== selections.bodyType)
          return false;
        if (
          selections.specialty &&
          goon.specialty.name !== selections.specialty
        )
          return false;

        if (selections.tools.length > 0) {
          const goonToolIds = goon.tools.map((t: any) =>
            t.documentId.toString()
          );
          const hasAllTools = selections.tools.every((toolId) =>
            goonToolIds.includes(toolId)
          );
          if (!hasAllTools) return false;
        }

        return true;
      });

      setMatchCount(filtered.length);
      setLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [selections, allGoons]);

  const step = STEPS[currentStepIndex];
  const progress = (currentStepIndex + 1) * PROGRESS_STEP;

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Finish and redirect with all params
      router.push({
        pathname: "/(tabs)/goons",
        params: {
          specialty: selections.specialty,
          gender: selections.gender,
          bodyType: selections.bodyType,
          tools: selections.tools.join(","),
          quantity: selections.quantity.toString(),
        },
      });
      // Optional: Reset builder state after a delay or when returning
      setTimeout(() => {
        setCurrentStepIndex(0);
        setSelections({ tools: [], quantity: 1 });
      }, 500);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const isNextDisabled = () => {
    switch (step) {
      case "gender":
        return !selections.gender;
      case "bodyType":
        return !selections.bodyType;
      case "specialty":
        return !selections.specialty;
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case "gender":
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Select Gender</Text>
            <Text style={styles.stepSubtitle}>
              Who are you looking for today?
            </Text>
            <View style={styles.optionsGrid}>
              {["Male", "Female"].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.optionCard,
                    {
                      backgroundColor:
                        selections.gender === gender
                          ? colors.primary
                          : colors.surfaceVariant,
                    },
                  ]}
                  onPress={() => setSelections({ ...selections, gender })}
                >
                  <Feather
                    name={
                      gender === "Male"
                        ? "user"
                        : gender === "Female"
                        ? "user"
                        : "users"
                    }
                    size={32}
                    color={
                      selections.gender === gender
                        ? colors.onPrimary
                        : colors.onSurfaceVariant
                    }
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        color:
                          selections.gender === gender
                            ? colors.onPrimary
                            : colors.onSurfaceVariant,
                      },
                    ]}
                  >
                    {gender}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case "bodyType":
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Body Type</Text>
            <Text style={styles.stepSubtitle}>
              Choose the physique that fits the job.
            </Text>
            <View style={styles.optionsList}>
              {["Slim", "Athletic", "Heavy", "Average"].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor:
                        selections.bodyType === type
                          ? colors.primaryContainer
                          : colors.surface,
                      borderColor:
                        selections.bodyType === type
                          ? colors.primary
                          : "transparent",
                    },
                  ]}
                  onPress={() =>
                    setSelections({ ...selections, bodyType: type })
                  }
                >
                  <Text
                    style={[
                      styles.optionRowText,
                      {
                        color:
                          selections.bodyType === type
                            ? colors.onPrimaryContainer
                            : colors.onSurface,
                        fontWeight:
                          selections.bodyType === type ? "700" : "400",
                      },
                    ]}
                  >
                    {type}
                  </Text>
                  {selections.bodyType === type && (
                    <Feather name="check" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case "specialty":
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Specialty</Text>
            <Text style={styles.stepSubtitle}>
              What skills do they need to have?
            </Text>
            <View style={styles.optionsGrid}>
              {specialties.map((spec) => (
                <TouchableOpacity
                  key={spec.documentId}
                  style={[
                    styles.optionCard,
                    {
                      backgroundColor:
                        selections.specialty === spec.name
                          ? colors.primary
                          : colors.surfaceVariant,
                    },
                  ]}
                  onPress={() =>
                    setSelections({ ...selections, specialty: spec.name })
                  }
                >
                  <Feather
                    name={spec.icon as any}
                    size={28}
                    color={
                      selections.specialty === spec.name
                        ? colors.onPrimary
                        : colors.onSurfaceVariant
                    }
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        color:
                          selections.specialty === spec.name
                            ? colors.onPrimary
                            : colors.onSurfaceVariant,
                        marginTop: 8,
                      },
                    ]}
                  >
                    {spec.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case "tools":
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Tools</Text>
            <Text style={styles.stepSubtitle}>
              Equip them with the right gear.
            </Text>
            {matchCount !== null && (
              <View style={styles.matchCountContainer}>
                <Text
                  style={[styles.matchCountText, { color: colors.primary }]}
                >
                  {loading
                    ? "Checking matches..."
                    : `${matchCount} Goons match your criteria`}
                </Text>
              </View>
            )}
            <View style={styles.optionsList}>
              {tools.map((tool) => {
                const isSelected = selections.tools.includes(tool.documentId);
                return (
                  <TouchableOpacity
                    key={tool.documentId}
                    style={[
                      styles.optionRow,
                      {
                        backgroundColor: isSelected
                          ? colors.primaryContainer
                          : colors.surface,
                        borderColor: isSelected
                          ? colors.primary
                          : "transparent",
                      },
                    ]}
                    onPress={() => {
                      const newTools = isSelected
                        ? selections.tools.filter(
                            (id) => id !== tool.documentId
                          )
                        : [...selections.tools, tool.documentId];
                      setSelections({ ...selections, tools: newTools });
                    }}
                  >
                    <View style={styles.toolRowContent}>
                      <Feather
                        name={tool.icon as any}
                        size={20}
                        color={
                          isSelected
                            ? colors.onPrimaryContainer
                            : colors.onSurface
                        }
                      />
                      <Text
                        style={[
                          styles.optionRowText,
                          {
                            color: isSelected
                              ? colors.onPrimaryContainer
                              : colors.onSurface,
                            fontWeight: isSelected ? "700" : "400",
                          },
                        ]}
                      >
                        {tool.name}
                      </Text>
                    </View>
                    {isSelected && (
                      <Feather name="check" size={20} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      case "quantity":
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Quantity</Text>
            <Text style={styles.stepSubtitle}>How many goons do you need?</Text>
            <View style={styles.optionsGrid}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.optionCard,
                    {
                      width: "30%", // 3 columns
                      aspectRatio: 1,
                      backgroundColor:
                        selections.quantity === num
                          ? colors.primary
                          : colors.surfaceVariant,
                    },
                  ]}
                  onPress={() =>
                    setSelections({ ...selections, quantity: num })
                  }
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        fontSize: 24,
                        marginTop: 0,
                        color:
                          selections.quantity === num
                            ? colors.onPrimary
                            : colors.onSurfaceVariant,
                      },
                    ]}
                  >
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Spacer to simulate bottom sheet look if desired, or just header area */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>Goon Builder</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.closeButton}
          >
            <Feather
              name="x"
              size={24}
              color={dark ? colors.onSurface : "#000"}
            />
          </TouchableOpacity>
        </View>
        <ProgressBar
          progress={progress}
          color={colors.primary}
          style={styles.progressBar}
        />
      </View>

      <View
        style={[
          styles.sheetContainer,
          {
            backgroundColor: dark ? "#1E1E1E" : "#FFFFFF",
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStepContent()}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              backgroundColor: dark ? "#1E1E1E" : "#FFFFFF",
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          {currentStepIndex > 0 && (
            <TouchableOpacity
              style={[styles.navButton, styles.backButton]}
              onPress={handleBack}
            >
              <Text style={{ color: colors.onSurface }}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.navButton,
              styles.nextButton,
              {
                backgroundColor: isNextDisabled()
                  ? colors.surfaceDisabled
                  : colors.primary,
                flex: currentStepIndex === 0 ? 1 : 0.7, // Expand if no back button
              },
            ]}
            onPress={handleNext}
            disabled={isNextDisabled()}
          >
            <Text
              style={{
                color: isNextDisabled()
                  ? colors.onSurfaceDisabled
                  : colors.onPrimary,
                fontWeight: "bold",
              }}
            >
              {step === "quantity" ? "Find Goons" : "Next"}
            </Text>
            {step !== "quantity" && (
              <Feather
                name="arrow-right"
                size={18}
                color={
                  isNextDisabled() ? colors.onSurfaceDisabled : colors.onPrimary
                }
                style={{ marginLeft: 8 }}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
  },
  closeButton: {
    padding: 4,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  sheetContainer: {
    flex: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 24,
    overflow: "hidden",
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 120, // Space for footer
  },
  stepContent: {
    gap: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    opacity: 0.6,
    marginBottom: 24,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  optionCard: {
    width: "48%",
    aspectRatio: 1,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
  },
  optionsList: {
    gap: 12,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  toolRowContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  optionRowText: {
    fontSize: 16,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  navButton: {
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  backButton: {
    width: "25%",
  },
  nextButton: {
    flex: 1,
    marginLeft: 12,
  },
  matchCountContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "rgba(156, 39, 176, 0.1)",
    borderRadius: 12,
    alignItems: "center",
  },
  matchCountText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
