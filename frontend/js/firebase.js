import{ initializeApp } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyAfzRH5GHwWqQAI3KEUVucXAmwkQlVIY94",
    authDomain: "maintenance-system-22aad.firebaseapp.com",
    projectId: "maintenance-system-22aad",
    storageBucket: "maintenance-system-22aad.firebasestorage.app",
    messagingSenderId: "920364473192",
    appId: "1:920364473192:web:afcdf4f246e4d9e612d4dd",
    measurementId: "G-W71ZKK068M"
  };
  
  // Initialize Firebase
  const firebaseApp = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);

  export const auth = getAuth(firebaseApp);