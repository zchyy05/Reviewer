import { useLocalSearchParams } from "expo-router";
import { PencilIcon, PlusCircle, TrashIcon } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadData, saveData } from "../../utils/storage";

export default function SubjectDetail() {
  const { subject } = useLocalSearchParams();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [subjectData, setSubjectData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const flatListRef = useRef(null);

  useEffect(() => {
    loadSubject();
  }, []);

  const loadSubject = async () => {
    const subjects = await loadData("subjects");
    const found = subjects.find((s) => s.name === subject);
    setSubjectData(found);
  };

  const addQuestion = async () => {
    if (!question || !answer) return Alert.alert("Please fill both fields");
    const subjects = await loadData("subjects");
    const index = subjects.findIndex((s) => s.name === subject);
    if (index === -1) return;
    subjects[index].questions.push({ question, answer });
    await saveData("subjects", subjects);
    setQuestion("");
    setAnswer("");
    setAdding(false);
    loadSubject();
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  const deleteQuestion = async (index) => {
    Alert.alert("Delete Question", "Are you sure you want to delete this?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const subjects = await loadData("subjects");
          const sIndex = subjects.findIndex((s) => s.name === subject);
          if (sIndex === -1) return;
          subjects[sIndex].questions.splice(index, 1);
          await saveData("subjects", subjects);
          loadSubject();
        },
      },
    ]);
  };

  const openEditModal = (item, index) => {
    setSelectedIndex(index);
    setEditQuestion(item.question);
    setEditAnswer(item.answer);
    setEditing(true);
  };

  const updateQuestion = async () => {
    if (!editQuestion || !editAnswer)
      return Alert.alert("Please fill both fields");
    const subjects = await loadData("subjects");
    const sIndex = subjects.findIndex((s) => s.name === subject);
    if (sIndex === -1) return;
    subjects[sIndex].questions[selectedIndex] = {
      question: editQuestion,
      answer: editAnswer,
    };
    await saveData("subjects", subjects);
    setEditing(false);
    setEditQuestion("");
    setEditAnswer("");
    setSelectedIndex(null);
    loadSubject();
  };

  if (!subjectData) return null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View className="flex-1">
          <FlatList
            ref={flatListRef}
            data={subjectData.questions}
            keyExtractor={(item, i) => i.toString()}
            contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View className="mb-3">
                <Text className="text-2xl font-bold mb-1">
                  {subjectData.name}
                </Text>
                <Text className="text-gray-600 mb-3">
                  Duration: {subjectData.duration} days
                </Text>

                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-lg font-semibold">Questions</Text>
                  <TouchableOpacity
                    onPress={() => setAdding(true)}
                    className="flex-row items-center bg-blue-600 px-3 py-2 rounded-lg"
                  >
                    <PlusCircle color="white" size={18} />
                    <Text className="text-white font-semibold ml-2">Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
            renderItem={({ item, index }) => (
              <View className="bg-gray-100 rounded-lg p-3 mb-2">
                <Text className="font-semibold">Q: {item.question}</Text>
                <Text className="text-gray-700 mb-2">A: {item.answer}</Text>

                <View className="flex-row justify-end gap-2">
                  <TouchableOpacity
                    onPress={() => openEditModal(item, index)}
                    className="bg-yellow-500 px-3 py-1 rounded-lg"
                  >
                    <PencilIcon color="white" size={16} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => deleteQuestion(index)}
                    className="bg-red-600 px-3 py-1 rounded-lg"
                  >
                    <TrashIcon color="white" size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      </TouchableWithoutFeedback>

      {/* Edit Question Modal */}
      <Modal visible={editing} transparent animationType="slide">
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white w-80 rounded-lg p-5">
            <Text className="text-xl font-semibold mb-3 text-center">
              Edit Question
            </Text>

            <TextInput
              placeholder="Question"
              className="border rounded-lg p-3 mb-2"
              value={editQuestion}
              onChangeText={setEditQuestion}
            />
            <TextInput
              placeholder="Answer"
              className="border rounded-lg p-3 mb-3"
              value={editAnswer}
              onChangeText={setEditAnswer}
            />

            <View className="flex-row justify-end space-x-3">
              <TouchableOpacity
                onPress={() => setEditing(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={updateQuestion}
                className="px-4 py-2 bg-green-600 rounded-lg"
              >
                <Text className="text-white font-semibold">Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Question Modal */}
      <Modal visible={adding} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center items-center bg-black/50"
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="bg-white w-80 rounded-lg p-5">
              <Text className="text-xl font-semibold mb-3 text-center">
                Add Question
              </Text>

              <TextInput
                className="border rounded-lg p-3 mb-2"
                placeholder="Question"
                value={question}
                onChangeText={setQuestion}
              />
              <TextInput
                className="border rounded-lg p-3 mb-3"
                placeholder="Answer"
                value={answer}
                onChangeText={setAnswer}
              />

              <View className="flex-row justify-end space-x-3">
                <TouchableOpacity
                  onPress={() => setAdding(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg"
                >
                  <Text>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={addQuestion}
                  className="px-4 py-2 bg-blue-600 rounded-lg"
                >
                  <Text className="text-white font-semibold">Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
