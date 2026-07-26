/* ============================================================
   DATA LAYER — dummy seed + localStorage persistence
   ============================================================ */
const LS_KEY = 'kingsman_mvp_v1';
const DAY_NAMES = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const DAY_FULL  = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const MONTHS    = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const ICONS = {
  cut:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg>',
  beard:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5v5a8 8 0 0 0 16 0V5"/><path d="M9 14c1 1.5 5 1.5 6 0"/></svg>',
  towel:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7h18M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/></svg>',
  tattoo:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m12 2 2.4 6.6L21 9l-5 4 1.6 7L12 16l-5.6 4L8 13 3 9l6.6-.4z"/></svg>',
  kids:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>',
  wash:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  crown:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8l4 4 5-7 5 7 4-4v10H3z"/></svg>',
  arrowLeft:'<svg class="btn-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
  star:'<svg class="rating-pick-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.8z"/></svg>'
};
const SERVICE_ICON_KEYS = ['cut','beard','towel','tattoo','kids','wash','crown'];

function seedData(){
  const services = [
    {id:'s1', name:'Haircut Classic', duration:45, price:50000, icon:'cut',   desc:'Potongan klasik presisi + cuci & styling.'},
    {id:'s2', name:'Haircut + Beard', duration:60, price:75000, icon:'beard', desc:'Paket lengkap potong rambut & rapikan jenggot.'},
    {id:'s3', name:'Beard Trim', duration:30, price:35000, icon:'beard',      desc:'Cukur & bentuk jenggot/kumis rapi.'},
    {id:'s4', name:'Hot Towel Shave', duration:40, price:60000, icon:'towel',  desc:'Cukur bersih tradisional dengan handuk hangat.'},
    {id:'s5', name:'Hair Tattoo / Line Up', duration:30, price:40000, icon:'tattoo', desc:'Garis tegas atau motif hair tattoo.'},
    {id:'s6', name:'Kids Cut', duration:30, price:40000, icon:'kids',          desc:'Potongan ramah anak, sabar & menyenangkan.'},
    {id:'s7', name:'Hair Wash + Styling', duration:30, price:30000, icon:'wash', desc:'Cuci rambut + pomade/styling rapi.'},
    {id:'s8', name:'Premium Package', duration:90, price:120000, icon:'crown', desc:'Cut + beard + hot towel. Pengalaman premium.'}
  ];
  const barbers = [
    {id:'b1', name:'Andre Pratama', nickname:'The Blade', specialty:'Fade & Classic Cut', rating:4.9, open:'10:00', close:'21:00', daysOff:[0], initials:'AP', color:'linear-gradient(150deg,#e6c56b,#9c7a2e)'},
    {id:'b2', name:'Rizky Maulana', nickname:'The Razor', specialty:'Beard & Hot Shave', rating:4.8, open:'10:00', close:'21:00', daysOff:[1], initials:'RM', color:'linear-gradient(150deg,#d9a441,#8a5a2b)'},
    {id:'b3', name:'Bagus Santoso', nickname:'The Artist', specialty:'Hair Tattoo & Styling', rating:4.7, open:'11:00', close:'20:00', daysOff:[0], initials:'BS', color:'linear-gradient(150deg,#c8a24a,#6b4f24)'},
    {id:'b4', name:'Dimas Wahyu', nickname:'The Gentle', specialty:'Kids & Family Cut', rating:4.8, open:'10:00', close:'19:00', daysOff:[2], initials:'DW', color:'linear-gradient(150deg,#e6c56b,#a8842f)'}
  ].map(({id,name,nickname,specialty,rating,open,close,daysOff,initials,color})=>({id,name,nickname,specialty,rating,open,close,daysOff,initials,color}));

  // a few dummy bookings around "today" so the admin calendar isn't empty
  const t = new Date(); const iso = d=>toISO(d);
  const d0 = iso(t), d1 = iso(addDays(t,1)), dm1 = iso(addDays(t,-1));
  const bookings = [
    mkBooking('s1','b1',d0,'10:00','Fajar Ramadhan','081234567001','dikonfirmasi'),
    mkBooking('s2','b1',d0,'13:00','Andi Saputra','081234567002','dikonfirmasi'),
    mkBooking('s4','b2',d0,'11:00','Yusuf Hidayat','081234567003','selesai',5,'Pelayanan cepat dan rapi.'),
    mkBooking('s8','b3',d0,'15:00','Rahmat Fauzi','081234567004','dikonfirmasi'),
    mkBooking('s3','b2',d1,'10:00','Ilham Akbar','081234567005','dikonfirmasi'),
    mkBooking('s1','b4',d1,'16:00','Bima Nugraha','081234567006','menunggu'),
    mkBooking('s6','b4',dm1,'14:00','Raka Putra','081234567007','selesai',4.8,'Anak nyaman selama potong rambut.'),
    mkBooking('s5','b3',dm1,'17:00','Gilang Ramadhan','081234567008','batal')
  ];
  return {services, barbers, bookings};
}
function mkBooking(serviceId,barberId,date,time,name,phone,status,rating=null,review=''){
  return {
    id:'bk_'+Math.random().toString(36).slice(2,9),
    code:genCode(),
    serviceIds:[serviceId],
    barberId,
    date,
    time,
    name,
    phone,
    email:'',
    note:'',
    status,
    createdAt:Date.now(),
    rating,
    review,
    ratedAt:rating?Date.now():null
  };
}
function genCode(){ return 'KM-'+Math.random().toString(36).slice(2,7).toUpperCase(); }

let store;
function loadStore(){
  try{ const raw = localStorage.getItem(LS_KEY); if(raw){ store = JSON.parse(raw); normalizeStore(); saveStore(); return; } }catch(e){}
  store = seedData(); saveStore();
}
function saveStore(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){} }
function resetStore(){ store = seedData(); saveStore(); }
function normalizeStore(){
  store.services=Array.isArray(store.services)?store.services:[];
  store.barbers=Array.isArray(store.barbers)?store.barbers:[];
  store.bookings=Array.isArray(store.bookings)?store.bookings:[];
  store.bookings.forEach(b=>{
    if(!('rating' in b)) b.rating=null;
    if(!('review' in b)) b.review='';
    if(!('ratedAt' in b)) b.ratedAt=null;
  });
}
