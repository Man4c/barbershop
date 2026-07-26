/* ============================================================
   HELPERS
   ============================================================ */
const $ = s => document.querySelector(s);
const app = () => document.getElementById('app');
function toISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function addDays(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x; }
function parseISO(s){ const [y,m,dd]=s.split('-').map(Number); return new Date(y,m-1,dd); }
function fmtIDR(n){ return 'Rp '+n.toLocaleString('id-ID'); }
function fmtDateLong(s){ const d=parseISO(s); return DAY_FULL[d.getDay()]+', '+d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear(); }
function fmtDateShort(s){ const d=parseISO(s); return DAY_NAMES[d.getDay()]+', '+d.getDate()+' '+MONTHS[d.getMonth()]; }
function getService(id){ return store.services.find(s=>s.id===id); }
function getBarber(id){ return store.barbers.find(b=>b.id===id); }
function esc(str){ return String(str==null?'':str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function toast(msg,type='success'){
  const t=$('#toast');
  if(!t) return;
  t.className='toast show toast-'+type;
  const icon = type==='error'
    ? '<span class="toast-bang">!</span>'
    : '<svg class="toast-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  t.innerHTML=`<span class="toast-ic">${icon}</span><span class="toast-msg">${esc(msg)}</span><span class="toast-bar"></span>`;
  clearTimeout(t._t);
  t._t=setTimeout(()=>t.classList.remove('show'),2800);
}
function stars(r){
  const rating=Math.max(0,Math.min(5,Number(r)||0));
  const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.8z"/></svg>';
  const items=Array.from({length:5},(_,i)=>{
    const fill=Math.max(0,Math.min(100,(rating-i)*100));
    return `<span class="rating-star">
      <span class="rating-star-base">${star}</span>
      <span class="rating-star-fill" style="width:${fill}%">${star}</span>
    </span>`;
  }).join('');
  return `<span class="rating-stars" aria-label="Rating ${rating.toFixed(1)} dari 5">${items}</span>`;
}
function ratedBookings(){
  return store.bookings.filter(b=>b.status==='selesai' && Number(b.rating)>0);
}
function averageRating(items){
  if(!items.length) return null;
  const avg=items.reduce((sum,item)=>sum+Number(item.rating||0),0)/items.length;
  return Math.round(avg*10)/10;
}
function customerRatingStats(){
  const rated=ratedBookings();
  return {average:averageRating(rated),count:rated.length};
}
function barberRatingStats(barberId){
  const rated=ratedBookings().filter(b=>b.barberId===barberId);
  return {average:averageRating(rated),count:rated.length};
}
function barberDisplayRating(barber){
  const stats=barberRatingStats(barber.id);
  return stats.average ?? Number(barber.rating||0);
}
function ratingLabel(value){
  return Number(value||0).toFixed(1).replace('.0','');
}
function avatarToneClass(id){ return ['b1','b2','b3','b4'].includes(id) ? 'avatar-tone-' + id : 'avatar-tone-default'; }
function witaNow(){
  const parts=new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',hour12:false
  }).formatToParts(new Date()).reduce((acc,p)=>{ acc[p.type]=p.value; return acc; },{});
  return {hour:Number(parts.hour),minute:Number(parts.minute)};
}
function shopOpenStatus(){
  const now=witaNow();
  const current=now.hour*60+now.minute;
  const open=10*60;
  const close=21*60;
  const fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0');
  if(current>=open && current<close){
    return {open:true,label:`Buka sekarang · tutup ${fmt(close)}`,className:'badge-open'};
  }
  return {
    open:false,
    label:current<open ? `Tutup · buka ${fmt(open)}` : `Tutup · buka besok ${fmt(open)}`,
    className:'badge-closed'
  };
}

/* ---- slot logic ---- */
function minutesToHM(m){ return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
function isBarberFree(barberId,date,time){
  return !store.bookings.some(b=>b.barberId===barberId && b.date===date && b.time===time && b.status!=='batal');
}
function barberDailyLoad(barberId,date){
  return store.bookings.filter(b=>b.barberId===barberId && b.date===date && b.status!=='batal').length;
}
function pickAutoAssignBarber(candidates,date){
  return [...candidates].sort((a,b)=>{
    const loadA=barberDailyLoad(a.id,date);
    const loadB=barberDailyLoad(b.id,date);
    if(loadA!==loadB) return loadA-loadB;
    const ratingA=barberDisplayRating(a);
    const ratingB=barberDisplayRating(b);
    if(ratingB!==ratingA) return ratingB-ratingA;
    return a.name.localeCompare(b.name);
  })[0];
}
function barberDaySlots(barberId,date){
  const b=getBarber(barberId); if(!b) return [];
  const wd=parseISO(date).getDay();
  if(b.daysOff.includes(wd)) return [];
  const [oh,om]=b.open.split(':').map(Number), [ch,cm]=b.close.split(':').map(Number);
  let cur=oh*60+om; const end=ch*60+cm; const out=[];
  const now=new Date(); const today = date===toISO(now);
  while(cur+60<=end){
    const t=minutesToHM(cur);
    if(today){ const sd=new Date(parseISO(date)); const [hh,mm]=t.split(':').map(Number); sd.setHours(hh,mm,0,0); if(sd<=now){cur+=60;continue;} }
    out.push(t); cur+=60;
  }
  return out;
}
// returns [{time, barberId}] for the chosen barber or 'any'
function availableSlots(date,barberId){
  if(barberId && barberId!=='any'){
    return barberDaySlots(barberId,date).filter(t=>isBarberFree(barberId,date,t)).map(t=>({time:t,barberId}));
  }
  const map={};
  store.barbers.forEach(b=>{
    barberDaySlots(b.id,date).forEach(t=>{
      if(isBarberFree(b.id,date,t)){
        if(!map[t]) map[t]=[];
        map[t].push(b);
      }
    });
  });
  return Object.keys(map).sort().map(t=>{
    const picked=pickAutoAssignBarber(map[t],date);
    return {time:t,barberId:picked.id};
  });
}
function bookingSlots(date,barberId){
  if(barberId && barberId!=='any'){
    return barberDaySlots(barberId,date).map(t=>({
      time:t,
      barberId,
      taken:!isBarberFree(barberId,date,t)
    }));
  }
  const map={};
  store.barbers.forEach(b=>{
    barberDaySlots(b.id,date).forEach(t=>{
      if(!map[t]) map[t]={free:[], taken:[]};
      if(isBarberFree(b.id,date,t)) map[t].free.push(b);
      else map[t].taken.push(b);
    });
  });
  return Object.keys(map).sort().map(t=>{
    const group=map[t];
    const picked=group.free.length ? pickAutoAssignBarber(group.free,date) : group.taken[0];
    return {time:t,barberId:picked?.id||null,taken:!group.free.length};
  });
}
