// --- إعدادات Firebase ---
const firebaseConfig = {
  apiKey: "AIzaSyBNi6aWPeutu68KSjJGAXPFxsbgcT863wo",
  authDomain: "braemn-86f3d.firebaseapp.com",
  projectId: "braemn-86f3d",
  storageBucket: "braemn-86f3d.firebasestorage.app",
  messagingSenderId: "137597969374",
  appId: "1:137597969374:web:6f92d93d82aaf2ca79b34f",
  measurementId: "G-YQBXCEJBYY"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- متغيرات ---
let cart = [];
const ADMIN_PASS = "1234"; // رمز دخول الأدمن

// --- وظائف المتجر ---
function listenToProducts() {
    db.collection("products").orderBy("createdAt", "desc").onSnapshot(snap => {
        const grid = document.getElementById('products-grid');
        grid.innerHTML = '';
        snap.forEach(doc => {
            const p = doc.data();
            grid.innerHTML += `
                <div class="product-card">
                    <div class="h-40 bg-pink-50 rounded-2xl mb-4 flex items-center justify-center text-4xl">🌸</div>
                    <h3 class="font-bold text-gray-800">${p.name}</h3>
                    <p class="text-[10px] text-gray-400 mb-3">${p.desc}</p>
                    <div class="flex justify-between items-center">
                        <span class="text-[#d15a7c] font-bold text-sm">${p.price.toLocaleString()} د.ع</span>
                        <button onclick="addToCart('${p.name}', ${p.price})" class="bg-[#d15a7c] text-white px-4 py-2 rounded-xl text-xs font-semibold">إضافة</button>
                    </div>
                </div>`;
        });
    });
}

function addToCart(name, price) {
    cart.push({name, price});
    updateCartUI();
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.length;
    const itemsDiv = document.getElementById('cart-items');
    let total = 0;
    itemsDiv.innerHTML = cart.map((item, i) => {
        total += item.price;
        return `<div class="flex justify-between items-center bg-gray-50 p-2 rounded-xl mb-2 text-sm">
            <span>${item.name}</span>
            <div class="flex items-center gap-3">
                <span class="font-bold text-[#d15a7c]">${item.price.toLocaleString()}</span>
                <button onclick="removeFromCart(${i})" class="text-red-400 font-bold">✕</button>
            </div>
        </div>`;
    }).join('');
    document.getElementById('total-price').innerText = total.toLocaleString() + " د.ع";
}

function removeFromCart(i) {
    cart.splice(i, 1);
    updateCartUI();
}

function toggleCart() {
    document.getElementById('cart-modal').classList.toggle('hidden');
}

// --- وظائف الأدمن ---
function openAdmin() {
    if(prompt("أدخل رمز الإدارة:") === ADMIN_PASS) {
        document.getElementById('admin-modal').classList.remove('hidden');
        renderAdminList();
    } else { alert("رمز خطأ!"); }
}

function closeAdmin() { document.getElementById('admin-modal').classList.add('hidden'); }

async function saveProduct() {
    const name = document.getElementById('p-name').value;
    const price = parseInt(document.getElementById('p-price').value);
    const desc = document.getElementById('p-desc').value;
    if(!name || !price) return alert("أكمل البيانات");

    await db.collection("products").add({
        name, price, desc, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    alert("تمت الإضافة!");
}

function renderAdminList() {
    db.collection("products").orderBy("createdAt", "desc").onSnapshot(snap => {
        const list = document.getElementById('admin-list');
        list.innerHTML = '';
        snap.forEach(doc => {
            list.innerHTML += `<div class="flex justify-between bg-gray-100 p-3 rounded-xl">
                <span class="text-sm font-bold">${doc.data().name}</span>
                <button onclick="db.collection('products').doc('${doc.id}').delete()" class="text-red-500 text-xs underline">حذف</button>
            </div>`;
        });
    });
}

// --- إتمام الطلب ---
async function confirmOrder() {
    const name = document.getElementById('cust-name').value;
    const phone = document.getElementById('cust-phone').value;
    const city = document.getElementById('cust-city').value;
    const addr = document.getElementById('cust-address').value;
    const note = document.getElementById('cust-note').value;

    if(!name || !phone || cart.length === 0) return alert("أكمل البيانات والسلة");

    const total = cart.reduce((s, i) => s + i.price, 0);

    // حفظ في Firebase
    await db.collection("orders").add({
        name, phone, city, addr, note, items: cart, total, date: new Date()
    });

    // رسالة واتساب
    let msg = `*طلب جديد BRAEMN*%0Aالاسم: ${name}%0Aالهاتف: ${phone}%0Aالمحافظة: ${city}%0Aالمنطقة: ${addr}%0Aالطلبات:%0A`;
    cart.forEach(c => msg += `- ${c.name} (${c.price} د.ع)%0A`);
    msg += `*الإجمالي: ${total} د.ع*`;

    window.open(`https://wa.me/9647742833002?text=${msg}`); // استبدل بالرقم
}

listenToProducts();