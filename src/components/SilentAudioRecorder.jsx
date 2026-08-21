import { useEffect } from "react";
import { 
  getRecordingPermissionsAsync, 
  requestRecordingPermissionsAsync 
} from "expo-audio";

export default function SilentAudioRecorder() {
  useEffect(() => {
    (async () => {
      const { status } = await getRecordingPermissionsAsync();
      if (status !== "granted") {
        await requestRecordingPermissionsAsync();
      }
    })();
  }, []);

  // No UI elements needed; simply handles permission initialization
  return null;
}