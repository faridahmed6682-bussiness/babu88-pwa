/* Firebase web config — Firebase Console > Project settings > Your apps > Web app
   থেকে config object-টা নিচে বসাও। Web apiKey public identifier, secret নয়;
   আসল security Firestore Rules + Auth দিয়ে হয়। Config না বসানো পর্যন্ত
   admin panel local (PIN) mode-এ চলবে এবং "Firebase connected নয়" দেখাবে। */
window.BABU88_ADMIN_EMAIL = "faridahmed6682@gmail.com";
window.BABU88_FIREBASE_CONFIG = null;
/* উদাহরণ (আসল মান console থেকে):
window.BABU88_FIREBASE_CONFIG = {
  apiKey: "...", authDomain: "babu88-pwa.firebaseapp.com",
  projectId: "babu88-pwa", storageBucket: "babu88-pwa.firebasestorage.app",
  messagingSenderId: "...", appId: "..."
};
*/
