import * as DocumentPicker from "expo-document-picker";
import { useFocusEffect } from "expo-router";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadData, saveData } from "../utils/storage";

export default function Library() {
  const [pdfs, setPdfs] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const existing = await loadData("library");
        setPdfs(existing);
      })();
    }, [])
  );

  const uploadPDF = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
    });
    if (res.canceled) return;
    const file = res.assets[0];
    const existing = await loadData("library");
    const updated = [...existing, { name: file.name, uri: file.uri }];
    await saveData("library", updated);
    setPdfs(updated);
  };

  const openPDF = async (uri) => {
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
        return;
      }
      await Linking.openURL(uri);
    } catch (e) {
      alert("Could not open PDF.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-5">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold">Library</Text>
      </View>

      <TouchableOpacity
        className="bg-purple-600 p-4 rounded-lg mb-4"
        onPress={uploadPDF}
      >
        <Text className="text-white text-center font-semibold">Upload PDF</Text>
      </TouchableOpacity>

      {pdfs.length === 0 ? (
        <Text className="text-gray-500 text-center mt-4">No PDFs yet.</Text>
      ) : (
        pdfs.map((p, i) => (
          <TouchableOpacity
            key={i}
            className="border-b border-gray-200 py-3"
            onPress={() => openPDF(p.uri)}
          >
            <Text className="font-medium text-blue-700">{p.name}</Text>
            <Text className="text-xs text-gray-500" numberOfLines={1}>
              {p.uri}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </SafeAreaView>
  );
}
