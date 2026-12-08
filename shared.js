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
const SPG_NAMES_BY_AREA = { // master_nama_spg.xlsx — hanya SPG AKTIF
  'Makassar': ['Adelia','Amel','Kamalia','Lilis Suriani','Muliani','Nadia','ST Rahmawati','Resky Audina','Rhiby Aliyah Pratiwi','Salsa Syabilla Zahra','Tiara - Indogrosir','Tiara Kusuma Purnamasari','Yuninda Natasya Amey'],
  'Kendari': ['Andi Sriwahyuni','Chairrunnisa','Nabila Febriani','Rosa - Indogrosir','Yuliana'],
  'Bone': ['Ernawati','Nur Azizah Oktaviani Harding'],
  'Palu': ['Ega Safitri','Elce Mosiewa','Fadila Larasaty A.S','Kristin Natalia Gulla'],
  'Poso': ['Elce Mosiewa'],
  'Manado': ['Christia Pauner','Christya Rawung','Fadillah Djoharam','Mayske Takasihaeng','Musdalifa Isima','Olivia Moniung','Paramita Spaer','Sarwendah - Indogrosir','Shealy Cohenia','Yessy Yolanda Kaligis','Yuniati Abdjul'],
  'Gorontalo': ['Sri Dewi Tomomi','Sri Rahayu Dongio']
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
['spg_stores'].forEach(docId =>
  db.collection('app_data').doc(docId).get()
    .then(d => { if(d.exists) _gmkMerge(docId==='spg_names' ? SPG_NAMES_BY_AREA : SPG_STORES_BY_AREA, d.data()); })
    .catch(e => console.warn('load '+docId+' failed', e)));
async function withFirestoreRetry(fn){ try{ return await fn(); }catch(e){ await new Promise(r=>setTimeout(r,1500)); return await fn(); } }
function showScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById(id).classList.add('active'); }
function goHome(){ location.href = 'https://hanatrial.github.io/VISIT/'; }
function toggleBox(id){ document.getElementById(id).classList.toggle('open'); }
/* Daftar toko dari file Klasifikasi (kolom B: Customer SO Group Desc) */
const GMK_STORES_BY_AREA = {
  'Bau Bau': ['BEAUTY KAMALI', 'DUA SEKAWAN/ JL PAHLAWAN', 'DUTA MODERN', 'HYPERMART BAU - BAU', 'MGM RAHA', 'PT. RAHMAT YUDI LIWANDA/JL WR MONGINSIDI NO 113', 'TOKO ADB LOMBE', 'UD HAFAS RAHA'],
  'Bone': ['(PR) TERNATE/ PSR SINJAI', 'HYPERMART BONE', 'SMART TOKO', 'SURYA INDAH AHMAD YANI', 'SURYA INDAH COKRO', 'SURYA INDAH MH THAMRIN', 'SURYA INDAH SUDIRMAN', 'SURYA INDAH SUKAWATI', 'SURYA INDAH WAHIDIN'],
  'Gorontalo': ['DK MART TELAGA', 'GELAEL GORONTALO', 'HYPERMART GORONTALO', 'KARSA UTAMA LESTARI', 'MAKRO SPM', 'MURAA SUPERMARKET', 'MURAA SUPERMARKET 2'],
  'Kendari': ['ADE SULTRA PERSADA', 'ALASKA SUPERMARKET', 'BEAUTY MT HARYONO', 'DAMAI SWALAYAN 1', 'DAMAI SWALAYAN 2', 'HYPERMART KOTA KENDARI', 'HYPERMART THE PARK KENDARI', 'KIWI SUPERMARKET', 'MARINA MART', 'MARINA SWALAYAN', 'MGM KOTA KENDARI', 'PT BANDA MULTI BAHANA', 'SANYA SWALAYAN', 'TOP MANDIRI PERKASA'],
  'Luwuk': ['CV ALL BERKEMBANG BERSAMA', 'INDRA GUNAWAN (MEGA LUTOS)', 'PT TOTAL MART PERKASA'],
  'Makassar': ['AWAL INTI MANDIRI (TAKALAR)', 'BENTENG MART', 'BINTANG MODE', 'CARREFOUR PENGAYOMAN MAKASSAR', 'CITRA COSMETIC BOULEVARD', 'CITRA COSMETIC PERINTIS', 'CITRA COSMETIC SAWERIGADING', 'CITRA SULAWESI SEJAHTERA MAKASSAR', 'CV CAHAYA SEJAHTERA MANDIRI', 'CV MAJU BERSAMA', 'DIAMOND MAKASSAR', 'EKTONG', 'FARMERS MARKET MAKASSAR', 'FOODMART PHINISI POINT MAKASSAR', 'Frestive - Makasar', 'GELAEL GORONTALO', 'GELAEL MAKASSAR', 'GRAND MALL', 'GRAND MODE', 'GRAND TOSERBA DAYA', 'GRAND TOSERBA HERTASNING', 'GRAND TOSERBA PENGAYOMAN', 'GRAND TOSERBA TANJUNG BUNGA', 'HENGKY TRANKU', 'HERO ALAUDDIN MAKASSAR', 'HERO MALL RATU INDAH MAKASSAR', 'HERO TAMALANREA', 'HYPERMART PANAKKUKANG MAKASSAR', 'INDO MODE', 'LOTTE MART MAKASSAR', 'LOTTE SHOPPING MAKASSAR', 'MEATSHOP GROCERY', 'MINIMART MAKASSAR', 'MISI PASARAYA MAKASSAR', 'OLALA MURAH', 'R8 MART LAIKANG', 'R8 MART TALASALAPANG', 'R8 MART TAMALATE', 'RAMAYANA MAKASSAR TOWN SQUARE', 'SATU SAMA HERTASNING', 'SATU SAMA KAREBOSI LINK', 'SATU SAMA LANDAK', 'SATU SAMA PERINTIS', 'SHANUR PUTRA TUNGGAL', 'SINAR ALAM (RANGGONG)', 'SINAR ANDALAS MM', 'TOP MODE KAKATUA', 'TOP MODE PERINTIS', 'TRANSMART TRANS STUDIO MAKASSAR', 'TRUFARM MAKASSAR', 'WANG MART'],
  'Mamuju': ['CV ALAM JAYA (SUBUR UNION)', 'FAMILY MART MAMUJU', 'HYPERMART MAMUJU'],
  'Manado': ['CENTURY MART', 'COOL SUPERMARKET', 'ERDITA MART', 'FRESH MART AIRMADIDI', 'FRESH MART / JLN. W MONGISIDI', 'FRESHMART WONASA', 'TOKO FRESH MART GUDANG', 'TOKO FRESH MART KEMBANG', 'TOKO FRESH MART PANIKI', 'TOKO FRESH MART TELING', 'TOKO FRESH MART TIKALA', 'TOKO FRESH MART WINANGUN', 'GELAEL MANADO', 'GIRIAN JAYA', 'GRAND CENTRAL 1', 'GRAND CENTRAL 2', 'HYPERMART LIPPO PLAZA KAIRAGI', 'HYPERMART MANADO TOWN SQUARE', 'LOTTE SHOPPING MANADO', 'MULTIMART MANADO', 'PT ABDI KARYA TOTABUAN', 'PT CITRA PARISINDO UTAMA', 'PT DRAGON BULAWAN', 'PT GOLDEN MITRA INTI PERKASA', 'PT JUMBO PRIMA', 'PT MEGARIA LESTARY INDAH', 'PT SEMBILAN BINTANG GEMILANG', 'SAKURA MART', 'TITA (KOTAMOBAGU)', 'TRUFARM', 'TRUFARM AIRMADIDI', 'TRUFARM KAIRAGI'],
  'Palopo': ['CITRA SULAWESI SEJAHTERA PALOPO', 'FRIDA MART', 'GIOFAN MART', 'HYPERMART PALOPO', 'MATAHARI SWALAYAN PALOPO', 'MITRA MART BELOPA', 'SEJAHTERA MART PONGTIKU', 'SEJAHTERA MART TANDUNG'],
  'Palu': ['ANEKA SWALAYAN', 'AS FROZEN PALU', 'AZ ZAHRA MART PASANGKAYU', 'BUMI NYIUR SWALAYAN', 'CLEO', 'CV FITRA NIAGA', 'GRAND HERO KOTA PALU', 'HYPERMART KOTA PALU', 'KOTA PALU MITRA UTAMA', 'REZKY KOSMETIK/DEPAN RYAN SWALAYAN PASANGKAYU', 'SEVEN MART', 'SWALAYAN MARIO'],
  'Pare-Pare': ['77 MART', 'BARU (ENREKANG)', 'CAHAYA MALLUSETASI', 'CITRA SULAWESI SEJAHTERA KOTA PAREPARE', 'CITRA SULAWESI SEJAHTERA PINRANG', 'CV BERKAT RESTU BUNDA', 'SINAR MANIS PARE-PARE', 'TOSERBA DIANA KOTA PAREPARE', 'VARIA BARU PINRANG'],
  'Poso': ['CV ASDAR MART', 'MORI MART', 'STAR MART BAHODOPI'],
};
