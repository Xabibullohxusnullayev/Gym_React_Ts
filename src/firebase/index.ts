import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth"
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyDqneLhKaRNc-DfUZnR7QrebGLzUxtfhL4",
  authDomain: "workout-react-fd141.firebaseapp.com",
  projectId: "workout-react-fd141",
  storageBucket: "workout-react-fd141.firebasestorage.app",
  messagingSenderId: "192520634664",
  appId: "1:192520634664:web:65f15114073b28ba5dd01d"
};
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)
const db = getFirestore(app)

export { auth, db }