import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBQVYxCy_AMToRZNRZiqCbvTuu-eBcCFQc",
  authDomain: "dispo-app-e25d2.firebaseapp.com",
  projectId: "dispo-app-e25d2",
  storageBucket: "dispo-app-e25d2.firebasestorage.app",
  messagingSenderId: "776883737920",
  appId: "1:776883737920:web:e396365691066eebbd56a5",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: [],
});

export const firestore = getFirestore(app);

export default app;
