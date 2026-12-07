/* Data & helper bersama — disalin dari VISIT (app.js / app-init.js).
   Kalau roster MDS di VISIT berubah, update juga MDS_BY_AREA di sini.
   Nama SPG & toko SPG tambahan otomatis ikut dari Firestore app_data. */
const FIREBASE_CONFIG={apiKey:"AIzaSyCtYc8uZICLzQrA1b7l00Yo_9V_rqNVOu0",authDomain:"mds-visit.firebaseapp.com",projectId:"mds-visit",storageBucket:"mds-visit.firebasestorage.app",messagingSenderId:"732603054928",appId:"1:732603054928:web:9f946bfa13d56d860a8a55"};
firebase.initializeApp(FIREBASE_CONFIG);
window.db = firebase.firestore();
const MDS_BY_AREA = {
  'Bau Bau':        ['Rizal'],
  'Bone':           ['A. Arwandi Amrah','M. Murdiono Arma','Amal Akbar','Ilham','Andi Reski'],
  'Gorontalo':      ['Aditya Hulopi','Mohammad Rahman Marwan','Abd. Rahman Lahay','Satrio Yusuf'],
  'Kendari':        ['Laode Asrad Ilhamid','Abdul Rahman (Rangga)','Dwi Haryanto','Rosa Sasmita'],
  'Luwuk':          ['Kadek Adi Merta Sastrawan'],
  'Makassar':       ['Sulfiana Rusdy','A. Mappanyukki','Andi Iswan Tenri Bau','Rahmat','Hasrar','Andi Muh. Nurfikrahturrahman','Musdalifah','Syafri'],
  'Mamuju':         ['Muhammad Rizky Sandria','Sugiono'],
  'Manado':         ['Melisa Pungky Mapaliey','Rivanti Gusti Husein','Ignacia Regina Naung','Ridlan Mangilong','Tesar','Meilani Watung'],
  'Palopo':         ['Tio Setiawan Rappun','Hijrayanti Mahruddin','Firman'],
  'Palu':           ['Muh Nasir K','Yuliana Rusli','Rafdi'],
  'Pare-Pare':      ['Marwan','Yurike Kyusuchi','Muhlis'],
  'Poso':           ['Syaifullah','Selvia Risvin Bandola'],
};
const AREAS = Object.keys(MDS_BY_AREA).sort((a,b)=>a.localeCompare(b));
const SPG_STORES_BY_AREA = {
  'Makassar': ['Satu Sama Landak','Satu Sama Perintis','Satu Sama Hertasning','Hengky Tranku','Top Mode Perintis','Grand Toserba Pengayoman','Ektong','Grand Toserba Hertasning','Satu Sama Karlink','Gelael','Grand Mall','Diamond','Indogrosir Makassar'],
  'Gorontalo': ['Indogrosir Gorontalo'],
  'Kendari': ['Indogrosir Kendari'],
  'Manado': ['Indogrosir Manado'],
  'Bone': ['Surya Indah Amir']
};
const SPG_NAMES_BY_AREA = {
  'Makassar': ['Amel','Ike Putri Magfirah','Kamalia','Lilis Suriani','Muliani','Nadia','Natasya','Resky Audina','Rhiby Aliyah Pratiwi','Salsa Syabilla Zahra','Sujar Event','Yuninda Natasya Amey'],
  'Kendari': ['Andi Sriwahyuni','Nabila Febriani','Nur Alvina Azizah Buburanda','Yuliana']
};
async function compressAndUpload(dataUrl){
  const img=new Image();
  await new Promise(r=>{img.onload=r;img.src=dataUrl;});
  const MAX=800;let w=img.width,h=img.height;
  if(w>MAX||h>MAX){if(w>h){h=Math.round(h*MAX/w);w=MAX;}else{w=Math.round(w*MAX/h);h=MAX;}}
  const c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,0,0,w,h);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.6));
  return await new Promise(r=>{const rd=new FileReader();rd.onload=()=>r(rd.result);rd.readAsDataURL(blob);});
}
function _gmkMerge(target, data){
  Object.entries(data||{}).forEach(([a,list]) => {
    if(!Array.isArray(list)) return;
    target[a] = target[a] || [];
    list.forEach(n => { if(n && !target[a].some(x => x.toLowerCase().trim()===String(n).toLowerCase().trim())) target[a].push(n); });
  });
}
['spg_names','spg_stores'].forEach(docId =>
  db.collection('app_data').doc(docId).get()
    .then(d => { if(d.exists) _gmkMerge(docId==='spg_names' ? SPG_NAMES_BY_AREA : SPG_STORES_BY_AREA, d.data()); })
    .catch(e => console.warn('load '+docId+' failed', e)));
async function withFirestoreRetry(fn){ try{ return await fn(); }catch(e){ await new Promise(r=>setTimeout(r,1500)); return await fn(); } }
function showScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById(id).classList.add('active'); }
function goHome(){ location.href = 'https://hanatrial.github.io/VISIT/'; }
function toggleBox(id){ document.getElementById(id).classList.toggle('open'); }
