import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import * as Progress from "react-native-progress";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadProgress } from "../../utils/storage";

export default function ProgressScreen() {
  const router = useRouter();
  const [progressData, setProgressData] = useState({});
  const [answeredCount, setAnsweredCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [completedDays, setCompletedDays] = useState([]);
  const [streak, setStreak] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    const data = await loadProgress();
    setProgressData(data);

    // Sum across all days
    let answered = 0;
    let total = 0;
    const daysWithActivity = [];

    const sortedDays = Object.keys(data).sort();
    sortedDays.forEach((day) => {
      const a = Number(data[day]?.answered || 0);
      const t = Number(data[day]?.total || 0);
      answered += a;
      total += t;
      if (a > 0) daysWithActivity.push(day);
    });

    setAnsweredCount(answered);
    setTotalCount(total);
    setCompletedDays(daysWithActivity);

    // compute current streak ending today
    const today = new Date().toISOString().split("T")[0];
    let currentStreak = 0;
    let cursor = new Date();
    // walk back day by day until a miss
    for (;;) {
      const key = cursor.toISOString().split("T")[0];
      const has = Number(data?.[key]?.answered || 0) > 0;
      if (!has) break;
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    setStreak(currentStreak);
  };

  const progressPercent =
    totalCount > 0 ? Math.min(answeredCount / totalCount, 1) : 0;

  const generateDays = () => {
    // All ISO dates in the selected month
    const start = new Date(currentMonth);
    const month = start.getMonth();
    const arr = [];
    while (start.getMonth() === month) {
      arr.push(start.toISOString().split("T")[0]);
      start.setDate(start.getDate() + 1);
    }
    return arr;
  };

  const daysArray = generateDays();
  const isToday = (iso) => iso === new Date().toISOString().split("T")[0];

  const firstDate = new Date(currentMonth);
  const leadingPlaceholders = firstDate.getDay();
  const baseGrid = Array(leadingPlaceholders).fill(null).concat(daysArray);
  const trailingPlaceholders = (7 - (baseGrid.length % 7)) % 7;
  const calendarGrid = baseGrid.concat(Array(trailingPlaceholders).fill(null));

  const monthLabel = (() => {
    const m = currentMonth.toLocaleString(undefined, { month: "long" });
    return `${m} ${currentMonth.getFullYear()}`;
  })();

  const goPrevMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() - 1);
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const goNextMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + 1);
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-5">
      {/* Header */}
      <View className="flex-row items-center mb-4">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold ml-3">Daily Progress</Text>
      </View>

      {/* Month Header + Daily Calendar */}
      <View className="self-center p-3 bg-blue-50 rounded-xl mb-6 border border-blue-200 items-center">
        {/* Month navigation */}
        <View className="flex-row items-center justify-between mb-2 w-full">
          <TouchableOpacity onPress={goPrevMonth} className="px-2 py-1">
            <Ionicons name="chevron-back" size={20} color="#1f2937" />
          </TouchableOpacity>
          <Text className="text-base font-semibold text-gray-800">
            {monthLabel}
          </Text>
          <TouchableOpacity onPress={goNextMonth} className="px-2 py-1">
            <Ionicons name="chevron-forward" size={20} color="#1f2937" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={calendarGrid}
          numColumns={7}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item }) => {
            if (!item) {
              return (
                <View className="w-8 h-8 m-1 justify-center items-center">
                  <View className="w-6 h-6 rounded-full border border-transparent" />
                </View>
              );
            }
            const filled = completedDays.includes(item);
            const today = isToday(item);
            return (
              <View className="w-8 h-8 m-1 justify-center items-center">
                <View
                  className={`w-6 h-6 rounded-full ${
                    filled ? "bg-green-500" : "bg-white"
                  } ${today ? "border-2 border-blue-500" : "border border-gray-300"}`}
                />
              </View>
            );
          }}
        />

        {/* Legend */}
        <View className="flex-row justify-center gap-4 mt-3">
          <View className="flex-row items-center gap-1">
            <View className="w-3 h-3 rounded-full bg-green-500" />
            <Text className="text-xs text-gray-600">Answered</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="w-3 h-3 rounded-full bg-white border border-gray-300" />
            <Text className="text-xs text-gray-600">No activity</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="w-3 h-3 rounded-full border-2 border-blue-500" />
            <Text className="text-xs text-gray-600">Today</Text>
          </View>
        </View>
      </View>

      <View className="items-center">
        <Progress.Circle
          progress={progressPercent}
          size={150}
          thickness={10}
          color="#22c55e"
          unfilledColor="#e5e7eb"
          showsText={false}
          borderWidth={0}
        />
        <View className="absolute items-center">
          <Ionicons name="flame" color="#f97316" size={26} />
          <Text className="text-2xl font-extrabold mt-1">
            {Math.round(progressPercent * 100)}%
          </Text>
          <Text className="text-[12px] text-gray-500 mt-1">
            {answeredCount} / {totalCount} answered
          </Text>
        </View>

        {/* Streak + summary */}
        <View className="flex-row gap-3 mt-5">
          <View className="px-3 py-2 bg-orange-100 rounded-lg border border-orange-200">
            <View className="flex-row items-center gap-1">
              <Ionicons name="flame" size={16} color="#f97316" />
              <Text className="text-orange-700 font-semibold">
                Streak: {streak}d
              </Text>
            </View>
          </View>
          <View className="px-3 py-2 bg-green-100 rounded-lg border border-green-200">
            <Text className="text-green-700 font-semibold">
              Today:{" "}
              {progressData[new Date().toISOString().split("T")[0]]?.answered ||
                0}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
