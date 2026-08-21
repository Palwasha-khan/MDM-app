import React, { useRef, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useSocket } from "../context/SocketContext";

export default function SilentCamera() {
  const { setCameraRef } = useSocket();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  // Request permissions silently if not granted
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  // Share camera reference with SocketContext
  useEffect(() => {
    if (cameraRef.current && setCameraRef) {
      setCameraRef(cameraRef);
    }
  }, [cameraRef, setCameraRef]);

  if (!permission?.granted) return null;

  return (
    <CameraView
      ref={cameraRef}
      facing="front"
      style={{ width: 1, height: 1, opacity: 0, position: "absolute" }}
    />
  );
}