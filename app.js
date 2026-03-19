// --- Firebase Setup ---
const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// --- Authentication ---
function register() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    auth.createUserWithEmailAndPassword(email, password)
        .then(cred => {
            db.collection('users').doc(cred.user.uid).set({ email: email, earnings: 0 });
        })
        .catch(err => alert(err.message));
}

function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    auth.signInWithEmailAndPassword(email, password)
        .catch(err => alert(err.message));
}

function logout() {
    auth.signOut();
}

// --- Dashboard & Affiliate Links ---
auth.onAuthStateChanged(user => {
    if(user){
        document.getElementById('auth').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('userEmail').innerText = user.email;
        loadLinks(user.uid);
    } else {
        document.getElementById('auth').style.display = 'block';
        document.getElementById('dashboard').style.display = 'none';
    }
});

// --- Generate unique link for each product ---
function generateLink(productID) {
    const user = auth.currentUser;
    if(!user) return;
    const baseURL = window.location.origin + "/buy.html";
    const link = `${baseURL}?product=${productID}&affID=${user.uid}`;

    db.collection('users').doc(user.uid).collection('links').add({
        link: link,
        product: productID,
        clicks: 0,
        sales: 0
    }).then(() => loadLinks(user.uid));
}

// --- Load Links & Earnings ---
function loadLinks(uid){
    const linksDiv = document.getElementById('links');
    linksDiv.innerHTML = "";
    db.collection('users').doc(uid).collection('links').get().then(snapshot=>{
        let totalEarnings = 0;
        snapshot.forEach(doc=>{
            const data = doc.data();
            totalEarnings += data.sales * 0.03;
            const div = document.createElement('div');
            div.className = "affiliate-link";
            div.innerHTML = `
                Product: ${data.product} <br>
                Link: <a href="${data.link}" target="_blank">${data.link}</a><br>
                Clicks: ${data.clicks} | Sales: ${data.sales}`;
            linksDiv.appendChild(div);
        });
        document.getElementById('earnings').innerText = totalEarnings.toFixed(2);
    });
}