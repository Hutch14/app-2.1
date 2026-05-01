import { getToken } from "firebase/messaging";
import { messaging } from "../firebase";

export const requestFCMToken = async () => {
  try {
    if (!messaging) {
      console.warn("Messaging is not initialized.");
      return null;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messaging);
      console.log("FCM Token generated:", token);
      return token;
    } else {
      console.log("Notification permission denied.");
    }
  } catch (error) {
    console.error("FCM Token Error:", error);
  }
  return null;
};