/* ============================================================
   BOOKING FLOW
   ============================================================ */
let draft = freshDraft();
function freshDraft(){ return {step:1, serviceIds:[], barberId:null, date:toISO(new Date()), time:null, assignBarber:null, name:'', phone:'', email:'', note:''}; }

const STEP_LABELS = ['Layanan','Barber','Jadwal','Data Diri','Konfirmasi'];
const STEP_DONE_ICON = '<svg class="step-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
const SELECT_CHECK_ICON = '<svg class="select-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

function renderBooking(syncStep = true){
  if(draft.step>5) draft.step=1;
  const previousStepper = document.querySelector('.stepper');
  const previousStepperScroll = previousStepper ? previousStepper.scrollLeft : 0;
  const steps = STEP_LABELS.map((l,i)=>{
    const n=i+1; const cls = n===draft.step?'active':(n<draft.step?'done':'');
    return `<div class="st ${cls}"><span class="n">${n<draft.step?STEP_DONE_ICON:n}</span>${l}</div>` + (i<STEP_LABELS.length-1?'<div class="bar"></div>':'');
  }).join('');

  let body='';
  if(draft.step===1) body=stepService();
  else if(draft.step===2) body=stepBarber();
  else if(draft.step===3) body=stepSchedule();
  else if(draft.step===4) body=stepForm();
  else if(draft.step===5) body=stepSummary();

  app().innerHTML = `
  <div class="wrap">
    <div class="page-head">
      <span class="eyebrow">Reservasi Online</span>
      <h1>Booking Jadwal</h1>
    </div>
    <div class="stepper">${steps}</div>
    <div id="stepBody">${body}</div>
  </div>`;

  if(syncStep) syncStepper();
  else restoreStepper(previousStepperScroll);
  if(draft.step===3) bindSchedule();
}
function restoreStepper(scrollLeft){
  const stepper=document.querySelector('.stepper');
  if(!stepper) return;
  requestAnimationFrame(()=>{ stepper.scrollLeft=scrollLeft; });
}
function syncStepper(){
  const stepper=document.querySelector('.stepper');
  const active=document.querySelector('.stepper .st.active');
  if(!stepper||!active) return;
  const centerActiveStep = (behavior='smooth')=>{
    const target = active.offsetLeft - (stepper.clientWidth - active.offsetWidth) / 2;
    stepper.scrollTo({left:Math.max(0,target), behavior});
  };
  requestAnimationFrame(()=>{
    centerActiveStep('auto');
    requestAnimationFrame(()=>centerActiveStep('smooth'));
  });
  setTimeout(()=>centerActiveStep('auto'), 80);
}

function stepService(){
  const opts = store.services.map(s=>{
    const sel = draft.serviceIds.includes(s.id)?'sel':'';
    return `<div class="opt ${sel}" onclick="toggleService('${s.id}')">
      <span class="check">${SELECT_CHECK_ICON}</span>
      <div class="oi">${ICONS[s.icon]||ICONS.cut}</div>
      <div><b>${esc(s.name)}</b><div class="m">${s.duration} menit</div><div class="pr">${fmtIDR(s.price)}</div></div>
    </div>`;
  }).join('');
  const total = draftTotal();
  return `<div class="panel">
    <h3>Pilih Layanan</h3>
    <p class="sub">Boleh pilih lebih dari satu. Total durasi & harga dihitung otomatis.</p>
    <div class="select-grid">${opts}</div>
    <div class="flow-actions">
      <a class="btn btn-ghost" onclick="go('/')">${ICONS.arrowLeft} Kembali</a>
      <button class="btn btn-gold" ${draft.serviceIds.length?'':'disabled'} onclick="gotoStep(2)">Lanjut · ${total.count} layanan · ${fmtIDR(total.price)}</button>
    </div>
  </div>`;
}
function toggleService(id){
  const i=draft.serviceIds.indexOf(id);
  if(i>=0) draft.serviceIds.splice(i,1); else draft.serviceIds.push(id);
  renderBooking(false);
}
function draftTotal(){
  const price = draft.serviceIds.reduce((a,id)=>a+(getService(id)?.price||0),0);
  const dur = draft.serviceIds.reduce((a,id)=>a+(getService(id)?.duration||0),0);
  return {price,dur,count:draft.serviceIds.length};
}

function stepBarber(){
  const anySel = draft.barberId==='any'?'sel':'';
  const opts = store.barbers.map(b=>{
    const sel = draft.barberId===b.id?'sel':'';
    const rating = barberDisplayRating(b);
    const ratingCount = barberRatingStats(b.id).count;
    return `<div class="opt opt-barber ${sel}" onclick="pickBarber('${b.id}')">
      <span class="check">${SELECT_CHECK_ICON}</span>
      <div class="avatar ${avatarToneClass(b.id)}">${b.initials}</div>
      <b>${esc(b.name)}</b>
      <div class="m">${esc(b.specialty)}</div>
      <div class="pr rating-bright">${stars(rating)} ${ratingLabel(rating)}${ratingCount?`<span class="review-count">${ratingCount} ulasan</span>`:''}</div>
    </div>`;
  }).join('');
  return `<div class="panel">
    <h3>Pilih Barber</h3>
    <p class="sub">Pilih barber favoritmu, atau "Siapa Saja" untuk slot tercepat tersedia.</p>
    <div class="select-grid barber-select-grid">
      <div class="opt opt-barber opt-any-barber ${anySel}" onclick="pickBarber('any')">
        <span class="check">${SELECT_CHECK_ICON}</span>
        <div class="avatar avatar-any">✦</div>
        <b>Siapa Saja</b>
        <div class="m">Barber tersedia tercepat</div>
      </div>
      ${opts}
    </div>
    <div class="flow-actions">
      <button class="btn btn-ghost" onclick="backToStep(1)">${ICONS.arrowLeft} Kembali</button>
      <button class="btn btn-gold" ${draft.barberId?'':'disabled'} onclick="gotoStep(3)">Lanjut Pilih Jadwal</button>
    </div>
  </div>`;
}
function pickBarber(id){ draft.barberId=id; draft.time=null; draft.assignBarber=null; renderBooking(false); }

function stepSchedule(){
  // 14-day date chips
  const today=new Date();
  let chips='';
  for(let i=0;i<14;i++){
    const d=addDays(today,i); const iso=toISO(d);
    const wd=d.getDay();
    // "off" if chosen specific barber is off that day (for 'any', always selectable, slots may be empty)
    let off=false;
    if(draft.barberId && draft.barberId!=='any'){ const b=getBarber(draft.barberId); if(b.daysOff.includes(wd)) off=true; }
    const sel = draft.date===iso?'sel':'';
    chips+=`<div class="date-chip ${sel} ${off?'off':''}" ${off?'':`onclick="pickDate('${iso}')"`}>
      <div class="dow">${DAY_NAMES[wd]}</div><div class="dn">${d.getDate()}</div><div class="mo">${MONTHS[d.getMonth()]}</div>
    </div>`;
  }
  const slots = bookingSlots(draft.date, draft.barberId);
  const slotsHtml = slots.length
    ? `<div class="slots">${slots.map(s=>{
      const cls = `${draft.time===s.time?'sel':''} ${s.taken?'taken':''}`.trim();
      const action = s.taken ? 'aria-disabled="true"' : `onclick="pickSlot('${s.time}','${s.barberId}')"`;
      return `<div class="slot ${cls}" ${action}>${s.time}</div>`;
    }).join('')}</div>`
    : `<div class="empty-slots">Tidak ada slot tersedia untuk tanggal ini. Silakan pilih tanggal lain.</div>`;
  const chosen = draft.time ? ` · jam <b class="text-gold">${draft.time}</b>` : '';
  return `<div class="panel">
    <h3>Pilih Tanggal & Jam</h3>
    <p class="sub">Slot ditampilkan real-time berdasarkan jadwal barber. Slot terisi otomatis tidak bisa dipilih.</p>
    <div class="date-scroll">${chips}</div>
    <div class="schedule-picked">${fmtDateLong(draft.date)}${chosen}</div>
    <div id="slotArea">${slotsHtml}</div>
    <div class="flow-actions">
      <button class="btn btn-ghost" onclick="backToStep(2)">${ICONS.arrowLeft} Kembali</button>
      <button class="btn btn-gold" ${draft.time?'':'disabled'} onclick="gotoStep(4)">Lanjut Isi Data</button>
    </div>
  </div>`;
}
function bindSchedule(){}
function pickDate(iso){ draft.date=iso; draft.time=null; draft.assignBarber=null; renderBooking(false); }
function pickSlot(time,barberId){ draft.time=time; draft.assignBarber=barberId; renderBooking(false); }

function stepForm(){
  return `<div class="panel">
    <h3>Data Pelanggan</h3>
    <p class="sub">Kami gunakan data ini untuk konfirmasi & reminder jadwal.</p>
    <div class="two-col">
      <div class="field" id="f-name">
        <label>Nama Lengkap *</label>
        <input id="in-name" value="${esc(draft.name)}" placeholder="cth. Fajar Ramadhan" oninput="draft.name=this.value">
        <div class="err">Nama wajib diisi.</div>
      </div>
      <div class="field" id="f-phone">
        <label>No. HP / WhatsApp *</label>
        <input id="in-phone" value="${esc(draft.phone)}" placeholder="cth. 081234567890" inputmode="numeric" oninput="draft.phone=this.value">
        <div class="err">Masukkan nomor HP yang valid (min. 9 digit).</div>
      </div>
    </div>
    <div class="field">
      <label>Email (opsional)</label>
      <input id="in-email" value="${esc(draft.email)}" placeholder="cth. nama@email.com" oninput="draft.email=this.value">
    </div>
    <div class="field">
      <label>Catatan Tambahan (opsional)</label>
      <textarea id="in-note" placeholder="cth. Minta fade tipis di samping" oninput="draft.note=this.value">${esc(draft.note)}</textarea>
    </div>
    <div class="flow-actions">
      <button class="btn btn-ghost" onclick="backToStep(3)">${ICONS.arrowLeft} Kembali</button>
      <button class="btn btn-gold" onclick="validateForm()">Lanjut ke Ringkasan</button>
    </div>
  </div>`;
}
function validateForm(){
  let ok=true;
  const nameOk = draft.name.trim().length>=2;
  const phoneOk = draft.phone.replace(/\D/g,'').length>=9;
  $('#f-name').classList.toggle('invalid',!nameOk);
  $('#f-phone').classList.toggle('invalid',!phoneOk);
  if(!nameOk||!phoneOk){ ok=false; }
  if(ok) gotoStep(5);
}

function stepSummary(){
  const t=draftTotal();
  const svcNames = draft.serviceIds.map(id=>getService(id)?.name).filter(Boolean).join(', ');
  const barber = draft.barberId==='any' ? (getBarber(draft.assignBarber)?.name||'Siapa Saja (otomatis)') : (getBarber(draft.barberId)?.name||'-');
  return `<div class="panel">
    <h3>Ringkasan Booking</h3>
    <p class="sub">Periksa kembali detail sebelum konfirmasi.</p>
    <div class="summary">
      <div class="r"><span>Layanan</span><b>${esc(svcNames)}</b></div>
      <div class="r"><span>Durasi total</span><b>± ${t.dur} menit</b></div>
      <div class="r"><span>Barber</span><b>${esc(barber)}</b></div>
      <div class="r"><span>Tanggal</span><b>${fmtDateLong(draft.date)}</b></div>
      <div class="r"><span>Jam</span><b>${draft.time} WITA</b></div>
      <div class="r"><span>Nama</span><b>${esc(draft.name)}</b></div>
      <div class="r"><span>No. HP</span><b>${esc(draft.phone)}</b></div>
      ${draft.email?`<div class="r"><span>Email</span><b>${esc(draft.email)}</b></div>`:''}
      ${draft.note?`<div class="r"><span>Catatan</span><b>${esc(draft.note)}</b></div>`:''}
      <div class="r total"><span>Total Bayar (di tempat)</span><b>${fmtIDR(t.price)}</b></div>
    </div>
    <div class="flow-actions">
      <button class="btn btn-ghost" onclick="backToStep(4)">${ICONS.arrowLeft} Kembali</button>
      <button class="btn btn-gold" onclick="confirmBooking()">Konfirmasi Booking</button>
    </div>
  </div>`;
}
function confirmBooking(){
  const finalBarber = draft.barberId==='any' ? draft.assignBarber : draft.barberId;
  const bk = {
    id:'bk_'+Math.random().toString(36).slice(2,9),
    code:genCode(),
    serviceIds:[...draft.serviceIds],
    barberId:finalBarber,
    date:draft.date, time:draft.time,
    name:draft.name.trim(), phone:draft.phone.trim(),
    email:draft.email.trim(), note:draft.note.trim(),
    status:'dikonfirmasi', createdAt:Date.now(),
    rating:null, review:'', ratedAt:null
  };
  store.bookings.push(bk); saveStore();
  const t=draftTotal();
  app().innerHTML = `<div class="wrap success-wrap">
    <div class="panel success success-panel">
      <div class="ic"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h2>Booking Terkonfirmasi!</h2>
      <p class="text-muted">Terima kasih, <b class="text-cream">${esc(bk.name)}</b>. Kursi sudah kami amankan. Tunjukkan kode ini saat datang.</p>
      <div class="code">${bk.code}</div>
      <div class="summary success-summary">
        <div class="r"><span>Layanan</span><b>${esc(bk.serviceIds.map(id=>getService(id)?.name).join(', '))}</b></div>
        <div class="r"><span>Barber</span><b>${esc(getBarber(bk.barberId)?.name||'-')}</b></div>
        <div class="r"><span>Jadwal</span><b>${fmtDateShort(bk.date)} · ${bk.time} WITA</b></div>
        <div class="r total"><span>Total</span><b>${fmtIDR(t.price)}</b></div>
      </div>
      <p class="success-note">Konfirmasi & reminder H-1 akan dikirim ke WhatsApp <b>${esc(bk.phone)}</b> (simulasi pada MVP).</p>
      <p class="success-note">Ulasan layanan baru tersedia setelah admin menandai booking ini sebagai <b>selesai</b>.</p>
      <div class="center-actions">
        <button class="btn btn-gold" onclick="resetAndBook()">Booking Lagi</button>
        <a class="btn btn-ghost" onclick="go('/')">Ke Beranda</a>
      </div>
    </div>
  </div>`;
  draft=freshDraft();
  window.scrollTo(0,0);
}
let pendingRating=0;
function reviewHashCode(){
  const hash=location.hash.replace(/^#/,'');
  const query=hash.includes('?') ? hash.split('?')[1] : '';
  return new URLSearchParams(query).get('code') || '';
}
function reviewForm(bk){
  return `<div class="rating-box" id="ratingBox">
    <h3>Bagaimana hasil layananmu?</h3>
    <p class="text-muted">Rating ini dihitung untuk rating pelanggan umum dan rating barber yang melayani kamu.</p>
    <div class="rating-pick" aria-label="Pilih rating">
      ${[1,2,3,4,5].map(n=>`<button type="button" onclick="pickBookingRating(${n})" aria-label="${n} bintang">${ICONS.star}</button>`).join('')}
    </div>
    <textarea id="ratingReview" placeholder="Catatan opsional, cth. fade rapi dan pelayanan ramah"></textarea>
    <button class="btn btn-ghost btn-sm btn-block" id="ratingSubmit" disabled onclick="submitBookingRating('${bk.id}')">Kirim Rating</button>
  </div>`;
}
function renderReview(){
  pendingRating=0;
  const code=reviewHashCode().trim().toUpperCase();
  const bk=code ? store.bookings.find(b=>b.code===code) : null;
  const body = !code
    ? `<div class="field"><label>Kode Booking</label><input id="reviewCode" placeholder="cth. KM-ABCDE" onkeydown="if(event.key==='Enter')go('/review?code='+this.value.trim().toUpperCase())"></div>
      <button class="btn btn-gold btn-block" onclick="go('/review?code='+$('#reviewCode').value.trim().toUpperCase())">Cek Booking</button>`
    : !bk
      ? `<p class="text-muted">Kode booking <b class="text-cream">${esc(code)}</b> tidak ditemukan.</p>
        <button class="btn btn-ghost btn-block" onclick="go('/review')">Coba Kode Lain</button>`
      : reviewContent(bk);
  app().innerHTML=`<div class="wrap success-wrap">
    <div class="panel success-panel">
      <span class="eyebrow">Ulasan Layanan</span>
      <h2 class="review-title">Beri Rating Setelah Layanan Selesai</h2>
      ${body}
    </div>
  </div>`;
}
function reviewContent(bk){
  const svc=bk.serviceIds.map(id=>getService(id)?.name).filter(Boolean).join(', ');
  const summary=`<div class="summary success-summary">
    <div class="r"><span>Kode</span><b>${esc(bk.code)}</b></div>
    <div class="r"><span>Layanan</span><b>${esc(svc)}</b></div>
    <div class="r"><span>Barber</span><b>${esc(getBarber(bk.barberId)?.name||'-')}</b></div>
    <div class="r"><span>Jadwal</span><b>${fmtDateShort(bk.date)} · ${bk.time} WITA</b></div>
    <div class="r"><span>Status</span><b>${esc(bk.status)}</b></div>
  </div>`;
  if(bk.status!=='selesai'){
    return `${summary}<p class="success-note">Ulasan belum tersedia karena layanan belum ditandai selesai.</p>`;
  }
  if(Number(bk.rating)>0){
    return `${summary}<div class="rating-thanks">
      <div class="rating-thanks-stars">${stars(bk.rating)}</div>
      <b>Ulasan sudah tersimpan.</b>
      ${bk.review?`<span>${esc(bk.review)}</span>`:''}
    </div>`;
  }
  return summary + reviewForm(bk);
}
function pickBookingRating(value){
  pendingRating=value;
  document.querySelectorAll('.rating-pick button').forEach((btn,i)=>btn.classList.toggle('active', i<value));
  const submit=$('#ratingSubmit');
  if(submit) submit.disabled=false;
}
function submitBookingRating(id){
  const bk=store.bookings.find(b=>b.id===id);
  if(!bk || bk.status!=='selesai' || !pendingRating) return;
  bk.rating=pendingRating;
  bk.review=($('#ratingReview')?.value||'').trim();
  bk.ratedAt=Date.now();
  saveStore();
  const box=$('#ratingBox');
  if(box){
    box.innerHTML=`<div class="rating-thanks">
      <div class="rating-thanks-stars">${stars(bk.rating)}</div>
      <b>Terima kasih atas ratingnya.</b>
      <span>Rating pelanggan dan rating barber sudah diperbarui.</span>
    </div>`;
  }
  toast('Rating tersimpan');
}
function resetAndBook(){ draft=freshDraft(); go('/booking'); }
function gotoStep(n){ draft.step=n; renderBooking(true); window.scrollTo(0,0); }
function backToStep(n){
  clearDraftFromStep(n);
  gotoStep(n);
}
function clearDraftFromStep(step){
  if(step<=1){
    draft.serviceIds=[];
    draft.barberId=null;
    draft.date=toISO(new Date());
    draft.time=null;
    draft.assignBarber=null;
    draft.name='';
    draft.phone='';
    draft.email='';
    draft.note='';
  }
  if(step<=2){
    draft.barberId=null;
    draft.date=toISO(new Date());
    draft.time=null;
    draft.assignBarber=null;
    draft.name='';
    draft.phone='';
    draft.email='';
    draft.note='';
  }
  if(step<=3){
    draft.date=toISO(new Date());
    draft.time=null;
    draft.assignBarber=null;
    draft.name='';
    draft.phone='';
    draft.email='';
    draft.note='';
  }
  if(step<=4){
    draft.name='';
    draft.phone='';
    draft.email='';
    draft.note='';
  }
}
