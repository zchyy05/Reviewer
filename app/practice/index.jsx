import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadData } from "../../utils/storage";

export default function PracticeList() {
  const [subjects, setSubjects] = useState([]);
  const router = useRouter();

  const loadSubjects = async () => {
    const data = await loadData("subjects");
    setSubjects(data);
  };

  // 👇 Re-runs every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadSubjects();
    }, [])
  );

  const handleSubjectPress = (item) => {
    if (!item.questions || item.questions.length === 0) {
      Alert.alert(
        "No Questions Yet",
        "This subject has no questions available. Please add some in the Create tab first."
      );
      return;
    }
    router.push(`/practice/${item.name}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-5">
      <Text className="text-2xl font-bold mb-4">Choose a Subject</Text>

      {subjects.length > 0 ? (
        <FlatList
          data={subjects}
          keyExtractor={(item, i) => i.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSubjectPress(item)}
              className={`p-4 rounded-lg mb-3 border ${
                !item.questions || item.questions.length === 0
                  ? "bg-gray-100 border-gray-300"
                  : "bg-blue-100 border-blue-300"
              }`}
            >
              <Text className="font-semibold text-lg">{item.name}</Text>
              <Text className="text-gray-500 mb-1">
                Duration: {item.duration} days
              </Text>
              {Array.isArray(item.questions) && item.questions.length > 0 ? (
                <Text className="text-green-700 text-sm font-medium">
                  {item.questions.length} questions available
                </Text>
              ) : (
                <Text className="text-gray-500 italic text-sm">
                  No questions yet
                </Text>
              )}
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text className="text-gray-400 text-center mt-10">
          No subjects available.
        </Text>
      )}
    </SafeAreaView>
  );
}
