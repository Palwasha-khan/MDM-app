import { io } from "socket.io-client";
import { SOCKET_URL } from "../utils/constants";

export const socket = io(SOCKET_URL, {
  transports: ["websocket"], // Forces WebSocket on React Native/Expo for stability
  autoConnect: true,
});

export const isSocketConnected = () => {
  return Boolean(socket && socket.connected);
};