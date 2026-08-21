import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import { Camera } from "expo-camera";
import { getRecordingPermissionsAsync } from "expo-audio";
import { sendPingRequest } from "../api/endpoints/deviceApi";

export const BACKGROUND_LOCATION_TASK = "background-location-ping";

export const checkBackgroundLocationGranted = async () => {
  const { status } = await Location.getBackgroundPermissionsAsync();
  return status === "granted";
};

TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
   
  if (error) {
    console.log("❌ [BG-TASK] Task Error:", error);
    return;
  }

  if (!data || !data.locations || data.locations.length === 0) {
    console.log("⚠️ [BG-TASK] No data received in task execution.");
    return;
  }

  const { locations } = data;
  const location = locations?.[0];
  if (!location) {
    console.log("⚠️ [BG-TASK] No locations array in payload.");
    return;
  }
 
  try {
    // Check permissions without triggering UI
    const cameraStatus = await Camera.getCameraPermissionsAsync();
    const micStatus = await getRecordingPermissionsAsync();

    const cameraPermission = cameraStatus.status === "granted" ? "granted" : "denied";
    const microphonePermission = micStatus.granted ? "granted" : "denied";
    // Call API
    const response = await sendPingRequest(
      location.coords.latitude,
      location.coords.longitude,
      cameraPermission,
      microphonePermission
    );

    console.log("✅ [BG-TASK] Ping API Success:");
  } catch (err) {
    console.log("❌ [BG-TASK] Ping API Failed!");
    console.log("   - Message:", err.message);
    console.log("   - Status:", err.response?.status);
    console.log("   - Server Data:", err.response?.data);
  }
});

export const startBackgroundLocationTracking = async () => {
  try { 
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== "granted") {
      console.log("Foreground location permission denied - skipping background start");
      return;
    }
 
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== "granted") {
      console.log("Background location permission denied");
      return;
    }
 
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);

      if (isRegistered) {
        console.log("Background location tracking already active");
        return;
      }

    console.log("Step 4: calling startLocationUpdatesAsync");
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 10*60000,
      distanceInterval: 0,
      deferredUpdatesInterval: 30000,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "MDM Tracking Active",
        notificationBody: "Sending periodic compliance pings to your organization.",
        notificationColor: "#10B981",
      },
    });

    console.log("Background location tracking started successfully!");
  } catch (err) {
    console.log("startBackgroundLocationTracking CRASHED:", err.message);
  }
};

export const stopBackgroundLocationTracking = async () => {
  const alreadyStarted = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  if (alreadyStarted) {
    await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    console.log("Background location tracking stopped");
  }
};