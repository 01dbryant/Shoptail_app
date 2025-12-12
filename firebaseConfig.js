// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDNR51Ondqyt3oiAGr-3mYtHq-rePz_rSo",
  authDomain: "shoptail-18b8e.firebaseapp.com",
  projectId: "shoptail-18b8e",
  storageBucket: "shoptail-18b8e.firebasestorage.app",
  messagingSenderId: "272250468508",
  appId: "1:272250468508:web:63973d192c69fef2f9d559"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
