import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Vibration, Alert } from "react-native";
import { socket } from "../api/socket";
import { useAuth } from "./AuthContext";
import { recordSilentAudio, captureSilentPhoto } from "../tasks/mediaTask";
import { uploadToCloudinary } from "../utils/upload";

const SocketContext = createContext({
  socket: null,
  isConnected: false,
  setCameraRef: () => {},
});

export function SocketProvider({ children }) {
  const { device } = useAuth();
  const registeredRef = useRef(false);
  const [isConnected, setIsConnected] = useState(socket.connected);
  const cameraRefState = useRef(null);
 
  const setCameraRef = (ref) => {
    cameraRefState.current = ref;
  };

  useEffect(() => {
    const deviceId = (device?.id || device?._id)?.toString();

    if (!deviceId) {
      if (socket.connected) {
        socket.disconnect();
      }
      registeredRef.current = false;
      setIsConnected(false);
      return;
    }

    const registerDevice = () => {
      socket.emit("register-device", deviceId);
      registeredRef.current = true;
      setIsConnected(true);
    };

    const handleConnect = () => {
      setIsConnected(true);
      registerDevice();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      registeredRef.current = false;
    };

    const handleConnectError = (err) => {
        console.log("❌ Socket connection error:", err.message);
        setIsConnected(false);
        registeredRef.current = false;
      };

      if (socket.connected) {
        registerDevice();
      } else {
        socket.connect();
      }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
 

    const handleCommand = async (payload) => {
      const { commandId, commandType, duration } = payload;
  
      if (commandType === "ring_alert") {
        Vibration.vibrate([0, 400, 200, 400]);
        Alert.alert("Alert", "Your admin has triggered a device alert.");
      } else if (commandType === "lock_warning") {
        Vibration.vibrate(500);
        Alert.alert("Lock Warning", "Your IT admin has flagged this device for a security review.");
      } else if (commandType === "compliance_warning") {
        Alert.alert(
          "Compliance Warning",
          "This device is not meeting company compliance requirements."
        );
      }

      else if (commandType === "capture_photo") {
        const result = await captureSilentPhoto(cameraRefState.current); // 👈 Pass cameraRef here
        let publicUrl = null;

        if (result?.success && result?.fileUri) {
          publicUrl = await uploadToCloudinary(result.fileUri, "photo");
        }
        socket.emit("command-completed", {
          commandId,
          status: publicUrl ? "executed" : "failed",
          payloadUrl: publicUrl,
          errorMessage: publicUrl ? null : "Failed to upload photo to Cloudinary",
        });
      } 
      
      else if (commandType === "record_audio") {
          const result = await recordSilentAudio(duration || 10);
          let publicUrl = null;

          if (result?.success && result?.fileUri) {
            publicUrl = await uploadToCloudinary(result.fileUri, "audio");
          }

          socket.emit("command-completed", {
            commandId,
            status: publicUrl ? "executed" : "failed",
            payloadUrl: publicUrl,
            errorMessage: publicUrl ? null : "Failed to upload audio to Cloudinary",
          });
        }
    };

    socket.on("command", handleCommand); 

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect); 
      socket.off("connect_error", handleConnectError);
      socket.off("command", handleCommand);
    };
  }, [device]);

  return <SocketContext.Provider value={{socket,isConnected,setCameraRef}}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}