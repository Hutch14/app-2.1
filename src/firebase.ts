import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyCV5bXdt4dmBksr12OmUQBwG0AdQDTtPbs",
  authDomain: "pedalexpress-database.firebaseapp.com",
  projectId: "pedalexpress-database",
  storageBucket: "pedalexpress-database.firebasestorage.app",
  messagingSenderId: "917046666443",
  appId: "1:917046666443:web:1ecfea833a88c2fd98274e"
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Firebase Cloud Messaging
export const messaging = getMessaging(app);