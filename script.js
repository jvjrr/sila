// 1. إعدادات Firebase (استبدلي هذا الجزء إذا كان لديك كود جديد)
const firebaseConfig = {
  apiKey: "AIzaSyBmgP1DBPG8Ca9dnrOQPuJ8rju0nHHE7Ac",
  authDomain: "medicine-reminder-2152c.firebaseapp.com",
  projectId: "medicine-reminder-2152c",
  storageBucket: "medicine-reminder-2152c.firebasestorage.app",
  messagingSenderId: "591163060092",
  appId: "1:591163060092:web:c21a4eca864c41e8a8fef9"
};

// تهيئة Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// عناصر الواجهة
const takeBtn = document.getElementById("takeBtn");
const statusText = document.getElementById("status");
const noteInput = document.getElementById("noteInput");
const installBtn = document.getElementById("installBtn");

// 🔹 رسائل حب عشوائية تظهر عند الفتح
const loveQuotes = [
  "متحرميش الدواء من شوفتك 👀",
];
document.getElementById("loveQuote").innerText = loveQuotes[Math.floor(Math.random() * loveQuotes.length)];

// الحصول على تاريخ اليوم (YYYY-MM-DD)
const getTodayDate = () => new Date().toISOString().split('T')[0];

// متغيرات التحكم
let lastInteractionTime = 0; // لمنع الإشعار الذاتي
let isFirstLoad = true; // لمنع الإشعار عند فتح الصفحة

// 2. طلب إذن الإشعارات
if (Notification.permission !== "granted") {
  Notification.requestPermission().then(permission => {
    if (permission === "granted") scheduleDailyNotification(16, 0, "وقت أخذ دواء حبيبتي 🤍");
  });
}

// 3. الاستماع للتغييرات في قاعدة البيانات (Real-time)
db.collection("medications").doc(getTodayDate())
  .onSnapshot((doc) => {
    if (doc.exists && doc.data().taken) {
      const data = doc.data();
      
      // تحديث الواجهة
      if (data.note) noteInput.value = data.note;
      if (takeBtn.innerText !== "تم إرسال الإشعار ✅") {
        takeBtn.innerText = "تم الأخذ (تحديث) 🔄";
        statusText.innerText = "شاطرة طمنتيني عليك❤️";
      }

      // إرسال إشعار (إذا لم يكن التحديث مني)
      const isMyAction = (Date.now() - lastInteractionTime) < 5000;
      if (!isMyAction && !isFirstLoad && Notification.permission === "granted") {
        const bodyText = data.note ? `ملاحظة: ${data.note}` : "حبيبتك أخذت الدواء الآن 🤍";
        new Notification("تم أخذ الدواء! ✅", { body: bodyText });
      }
    }
    isFirstLoad = false;
  }, (error) => {
    console.error("Error:", error);
    statusText.innerText = "مشكلة في الاتصال: " + error.message;
  });

// 4. عند الضغط على الزر
takeBtn.addEventListener("click", async () => {
  lastInteractionTime = Date.now();
  celebrate(); // احتفال القلوب
  
  const note = noteInput.value;
  takeBtn.innerText = "جاري الإرسال...";

  try {
    await db.collection("medications").doc(getTodayDate()).set({
      medicine: "دواء حبيبتي 🤍",
      taken: true,
      takenAt: firebase.firestore.FieldValue.serverTimestamp(),
      note: note
    });

    takeBtn.innerText = "تم إرسال الإشعار ✅";
    setTimeout(() => {
      if(takeBtn.innerText === "تم إرسال الإشعار ✅") takeBtn.innerText = "تم الأخذ (تحديث) 🔄";
    }, 3000);

  } catch (error) {
    console.error("Error writing document: ", error);
    statusText.innerText = "فشل الإرسال: " + error.message;
    takeBtn.innerText = "حاولي مرة أخرى ❌";
  }
});

// 5. تأثير القلوب
function createHeart() {
  const heart = document.createElement('div');
  heart.classList.add('heart');
  heart.innerText = Math.random() > 0.5 ? '🤍' : '🩷';
  heart.style.left = Math.random() * 100 + 'vw';
  heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
  heart.style.fontSize = (Math.random() * 20 + 15) + 'px';
  document.querySelector('.hearts-container').appendChild(heart);
  setTimeout(() => heart.remove(), 6000);
}
setInterval(createHeart, 500); // قلوب خفيفة دائماً

function celebrate() {
  for (let i = 0; i < 30; i++) {
    setTimeout(createHeart, i * 50); // قلوب كثيفة عند الضغط
  }
}

// 6. تثبيت التطبيق (PWA)
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'block';
});

installBtn.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt = null;
    installBtn.style.display = 'none';
  }
});

// 7. تسجيل Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => console.log("SW Registered"));
}

// 8. جدولة التنبيه اليومي (الساعة 16:00)
function scheduleDailyNotification(hour, minute, message) {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);
  
  // إذا كان الوقت قد مر اليوم، نجدوله لغد
  if (target < now) target.setDate(target.getDate() + 1);
  
  const timeout = target.getTime() - now.getTime();
  
  setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification("تذكير الدواء 💊", { body: message });
    }
    scheduleDailyNotification(hour, minute, message); // إعادة الجدولة لليوم التالي
  }, timeout);
}
// تشغيل الجدولة فوراً إذا كان الإذن ممنوحاً مسبقاً
if (Notification.permission === "granted") scheduleDailyNotification(16, 0, "وقت أخذ دواء حبيبتي 🤍");