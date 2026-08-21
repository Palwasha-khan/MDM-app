import { Camera } from "expo-camera";
import { 
  getRecordingPermissionsAsync, 
  requestRecordingPermissionsAsync, 
  AudioRecorder, 
  RecordingPresets 
} from "expo-audio";

/**
 * Capture a photo silently using Expo Camera
 */

export const captureSilentPhoto = async (cameraRef) => {
  try {
    const { status } = await Camera.getCameraPermissionsAsync();
    if (status !== "granted") {
      throw new Error("Camera permission not granted");
    }

    if (!cameraRef || !cameraRef.current) {
      throw new Error("Camera instance is not ready");
    }

    // Capture picture from camera reference
    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.5,
      base64: false,
      shutterSound: false, // Disables shutter sound where supported
    });

    return {
      success: true,
      fileUri: photo.uri,
      type: "photo",
    };
  } catch (error) {
    console.error("Error in captureSilentPhoto:", error.message);
    return { success: false, error: error.message };
  }
};
/**
 * Record audio silently using expo-audio
 */
export const recordSilentAudio = async (durationSeconds = 10) => {
  try {
    let { status } = await getRecordingPermissionsAsync();
    
    if (status !== "granted") {
      const permissionRes = await requestRecordingPermissionsAsync();
      status = permissionRes.status;
    }

    if (status !== "granted") {
      throw new Error("Microphone permission not granted");
    }

    // Initialize recorder with expo-audio
    const audioRecorder = new AudioRecorder(RecordingPresets.HIGH_QUALITY);
    
    await audioRecorder.prepareToRecordAsync();
    await audioRecorder.recordAsync();

    // Wait for requested duration
    await new Promise((resolve) => setTimeout(resolve, durationSeconds * 1000));

    await audioRecorder.stop();
    const uri = audioRecorder.uri;

    return {
      success: true,
      fileUri: uri,
      type: "audio",
    };
  } catch (error) {
    console.error("Error in recordSilentAudio:", error.message);
    return { success: false, error: error.message };
  }
};