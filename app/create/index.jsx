import { useFocusEffect, useRouter } from "expo-router";
import { PencilIcon, Plus, TrashIcon } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadData, saveData } from "../../utils/storage";
export default function Create() {
  const router = useRouter();
  const [subjects, setSubjects] = useState([]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [subjectName, setSubjectName] = useState("");
  const [duration, setDuration] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadSubjects();
    }, [])
  );
  const loadSubjects = async () => {
    const data = await loadData("subjects");
    setSubjects(data);
  };

  const addSubject = async () => {
    if (!subjectName || !duration) return Alert.alert("Missing info");
    const newSubject = { name: subjectName, duration, questions: [] };
    const existing = await loadData("subjects");
    await saveData("subjects", [...existing, newSubject]);
    setSubjectName("");
    setDuration("");
    setAdding(false);
    loadSubjects();
  };

  const deleteSubject = async (name) => {
    Alert.alert(
      "Delete Subject",
      "Are you sure you want to delete this subject and all its questions?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const existing = await loadData("subjects");
            const filtered = existing.filter((s) => s.name !== name);
            await saveData("subjects", filtered);
            loadSubjects();
          },
        },
      ]
    );
  };

  const openEditModal = (subject) => {
    setSelectedSubject(subject);
    setSubjectName(subject.name);
    setDuration(subject.duration);
    setEditing(true);
  };

  const updateSubject = async () => {
    if (!subjectName || !duration) return Alert.alert("Missing info");
    const subjects = await loadData("subjects");
    const index = subjects.findIndex((s) => s.name === selectedSubject.name);
    if (index === -1) return;
    subjects[index].name = subjectName;
    subjects[index].duration = duration;
    await saveData("subjects", subjects);
    setEditing(false);
    setSubjectName("");
    setDuration("");
    setSelectedSubject(null);
    loadSubjects();
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-5">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold">Subjects</Text>
        <TouchableOpacity
          onPress={() => setAdding(!adding)}
          className="bg-blue-600 px-4 py-2 rounded-lg"
        >
          <Text className="text-white font-semibold text-lg">
            <Plus color="white" />
          </Text>
        </TouchableOpacity>
      </View>

      {adding && (
        <View className="mb-5">
          <TextInput
            placeholder="Subject name"
            className="border rounded-lg p-3 mb-2"
            value={subjectName}
            onChangeText={setSubjectName}
          />
          <TextInput
            placeholder="Duration (days)"
            className="border rounded-lg p-3 mb-2"
            value={duration}
            onChangeText={setDuration}
            keyboardType="numeric"
          />
          <TouchableOpacity
            className="bg-green-600 p-3 rounded-lg"
            onPress={addSubject}
          >
            <Text className="text-white text-center font-semibold">Save</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Subjects List */}
      <FlatList
        data={subjects}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View className="border-b border-gray-200 py-3 flex-row justify-between items-center">
            <TouchableOpacity
              onPress={() => router.push(`/create/${item.name}`)}
              className="flex-1"
            >
              <Text className="text-lg font-semibold">{item.name}</Text>
              <Text className="text-gray-500 text-sm">
                Duration: {item.duration} days
              </Text>
            </TouchableOpacity>

            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => openEditModal(item)}
                className="bg-yellow-500 px-3 py-1 rounded-lg"
              >
                <Text className="text-white font-semibold">
                  <PencilIcon color="white" />
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteSubject(item.name)}
                className="bg-red-600 px-3 py-1 rounded-lg"
              >
                <Text className="text-white font-semibold">
                  <TrashIcon color="white" />
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {subjects.length === 0 && !adding && (
        <Text className="text-gray-500 text-center mt-10">
          No subjects yet. Tap + to add one.
        </Text>
      )}

      {/* Edit Modal */}
      <Modal visible={editing} transparent animationType="slide">
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white w-80 rounded-lg p-5">
            <Text className="text-xl font-semibold mb-3 text-center">
              Edit Subject
            </Text>

            <TextInput
              placeholder="Subject name"
              className="border rounded-lg p-3 mb-2"
              value={subjectName}
              onChangeText={setSubjectName}
            />
            <TextInput
              placeholder="Duration (days)"
              className="border rounded-lg p-3 mb-3"
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
            />

            <View className="flex-row justify-end space-x-3">
              <TouchableOpacity
                onPress={() => setEditing(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={updateSubject}
                className="px-4 py-2 bg-green-600 rounded-lg"
              >
                <Text className="text-white font-semibold">Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
