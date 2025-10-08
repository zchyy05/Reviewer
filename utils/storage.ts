import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveData = async (key: string, value: any) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Save error:", e);
  }
};

export const loadData = async (key: string) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Load error:", e);
    return [];
  }
};

// 🔥 new: track daily progress
export const addProgress = async (answered: number) => {
  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const current = (await loadData("progress")) || {};

  current[today] = {
    answered: (current[today]?.answered || 0) + answered,
    total: (current[today]?.total || 0) + answered,
  };

  await AsyncStorage.setItem("progress", JSON.stringify(current));
};

// 🔥 new: get progress
export const loadProgress = async () => {
  try {
    const data = await AsyncStorage.getItem("progress");
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};
// 🧠 new: track per-subject progress
export const saveSubjectProgress = async (
  subject: string,
  correctCount: number,
  totalCount: number
) => {
  try {
    const current = (await AsyncStorage.getItem("subjectProgress")) || "{}";
    const data = JSON.parse(current);

    data[subject] = {
      correct: correctCount,
      total: totalCount,
    };

    await AsyncStorage.setItem("subjectProgress", JSON.stringify(data));
  } catch (e) {
    console.error("Save subject progress error:", e);
  }
};

// 🧠 new: load per-subject progress
export const loadSubjectProgress = async () => {
  try {
    const data = await AsyncStorage.getItem("subjectProgress");
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error("Load subject progress error:", e);
    return {};
  }
};
