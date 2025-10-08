import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Dimensions,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadData, loadSubjectProgress } from "../utils/storage";

const { width } = Dimensions.get("window");
const CARD_SIZE = (width - 60) / 3;
const COLORS = [
  "#DBEAFE",
  "#DCFCE7",
  "#FEF3C7",
  "#FCE7F3",
  "#E0E7FF",
  "#FFE4E6",
];

export default function Home() {
  const [subjects, setSubjects] = useState([]);
  const [progressData, setProgressData] = useState({});
  const router = useRouter();
  useFocusEffect(
    useCallback(() => {
      loadSubjects();
      loadProgressData();
    }, [])
  );

  const loadSubjects = async () => {
    const data = await loadData("subjects");
    setSubjects(data);
  };

  const loadProgressData = async () => {
    const data = await loadSubjectProgress();
    setProgressData(data);
  };

  const getCardColor = (index) => COLORS[index % COLORS.length];

  // 🧩 Layout helper for centering cards
  const formatData = (data, numColumns) => {
    const numberOfFullRows = Math.floor(data.length / numColumns);
    let numberOfElementsLastRow = data.length - numberOfFullRows * numColumns;
    while (
      numberOfElementsLastRow !== numColumns &&
      numberOfElementsLastRow !== 0
    ) {
      data.push({ empty: true });
      numberOfElementsLastRow++;
    }
    return data;
  };

  const formattedSubjects = formatData([...subjects], 3);

  return (
    <SafeAreaView className="flex-1 bg-white p-5">
      <Text className="text-2xl font-bold mb-3 text-center">My Subjects</Text>

      {/* Subject Cards */}
      {subjects.length > 0 ? (
        <FlatList
          data={formattedSubjects}
          numColumns={3}
          keyExtractor={(item, index) => index.toString()}
          columnWrapperStyle={{ justifyContent: "center" }}
          renderItem={({ item, index }) => {
            if (item.empty) {
              return (
                <View
                  style={{
                    width: CARD_SIZE,
                    height: CARD_SIZE,
                    marginBottom: 15,
                  }}
                />
              );
            }

            const bgColor = getCardColor(index);
            const subjectProgress = progressData[item.name] || {
              correct: 0,
              total: item.questions?.length || 0,
            };

            return (
              <View
                className="mb-4 rounded-xl justify-center items-center"
                style={{
                  width: CARD_SIZE,
                  height: CARD_SIZE,
                  backgroundColor: bgColor,
                  marginHorizontal: 5,
                  shadowColor: "#000",
                  shadowOpacity: 0.1,
                  shadowOffset: { width: 0, height: 2 },
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Text className="font-semibold text-center mb-1">
                  {item.name}
                </Text>

                {Array.isArray(item.questions) && item.questions.length > 0 ? (
                  <>
                    <Text className="text-sm text-gray-700">
                      Total: {item.questions.length}
                    </Text>
                    <Text className="text-sm text-green-700 font-semibold">
                      Correct: {subjectProgress.correct} /{" "}
                      {subjectProgress.total}
                    </Text>
                  </>
                ) : (
                  <Text className="text-gray-500 italic text-sm">
                    No questions
                  </Text>
                )}
              </View>
            );
          }}
        />
      ) : (
        <Text className="text-gray-500 text-center mt-10">
          No subjects found. Add one in Create tab.
        </Text>
      )}

      {/* Buttons */}
      <View className="mt-6">
        <TouchableOpacity
          onPress={() => router.push("/practice")}
          className="bg-blue-600 p-4 rounded-xl mb-3"
        >
          <Text className="text-white text-center font-bold text-lg">
            Start Practice
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/progress")}
          className="bg-green-600 p-4 rounded-xl"
        >
          <Text className="text-white text-center font-bold text-lg">
            View Progress
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
