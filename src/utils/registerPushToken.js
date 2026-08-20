import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import axiosClient from "../api/axiosClient";

// Configure how notifications behave when the app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const registerForPushNotifications = async () => {
  if (!Device.isDevice) {
    console.log("⚠️ Push notifications require a physical device");
    return;
  }

  // 1. Setup Android Notification Channel (Crucial for EAS Builds & Android 8+)
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default Commands",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  // 2. Request Permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("❌ Push notification permission denied by user");
    return;
  }

  // 3. Fetch Push Token
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: "dff22947-42f0-4b6c-b92a-2503a895aeef",
    });

    const pushToken = tokenData.data; 
    const response = await axiosClient.post("/device/push-token", { pushToken });
    
  } catch (err) {
    console.log("❌ Failed to get/save push token:", err.response?.data || err.message);
  }
};

export const setupNotificationResponseListener = (navigationRef) => {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    console.log("🔔 Notification tapped by user:", response);
    navigationRef.current?.navigate("Notifications");
  });

  return () => subscription.remove();
};

export const checkLastNotificationResponse = async (navigationRef) => {
  const response = await Notifications.getLastNotificationResponseAsync();
  if (response) {
    console.log("🔔 App opened from killed state via notification:", response);
    navigationRef.current?.navigate("Notifications");
  }
};