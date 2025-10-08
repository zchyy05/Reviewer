import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addProgress,
  loadData,
  saveSubjectProgress,
} from "../../utils/storage";

export default function PracticeSubject() {
  const { subject } = useLocalSearchParams();
  const router = useRouter();
  const [subjectData, setSubjectData] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    loadSubject();
  }, []);

  const loadSubject = async () => {
    const subjects = await loadData("subjects");
    const found = subjects.find((s) => s.name === subject);
    if (!found) return Alert.alert("Subject not found");
    setSubjectData(found);
  };

  const submitAnswer = async () => {
    const correct =
      answer.trim().toLowerCase() ===
      subjectData.questions[current].answer.trim().toLowerCase();

    const newScore = correct ? score + 1 : score;
    setScore(newScore);

    await addProgress(1);

    const totalQuestions = subjectData.questions.length;
    await saveSubjectProgress(subject, newScore, totalQuestions);

    if (current + 1 < totalQuestions) {
      setCurrent(current + 1);
      setAnswer("");
    } else {
      setFinished(true);
    }
  };

  if (!subjectData) return null;

  if (finished)
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text className="text-2xl font-bold mb-4">All Done!</Text>
        <Text className="text-lg mb-6">
          You scored {score} / {subjectData.questions.length}
        </Text>

        <TouchableOpacity
          className="bg-blue-600 px-6 py-3 rounded-lg"
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold text-lg">Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );

  const question = subjectData.questions[current];

  return (
    <SafeAreaView className="flex-1 bg-white p-6">
      <Text className="text-xl font-bold mb-3">{subjectData.name}</Text>
      <Text className="text-gray-600 mb-5">
        Question {current + 1} of {subjectData.questions.length}
      </Text>

      <View className="bg-gray-100 p-4 rounded-lg mb-4">
        <Text className="text-lg font-semibold">{question.question}</Text>
      </View>

      <TextInput
        className="border rounded-lg p-3 mb-4"
        placeholder="Your answer..."
        value={answer}
        onChangeText={setAnswer}
      />

      <TouchableOpacity
        className="bg-green-600 p-3 rounded-lg"
        onPress={submitAnswer}
      >
        <Text className="text-white text-center font-semibold text-lg">
          Submit
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
