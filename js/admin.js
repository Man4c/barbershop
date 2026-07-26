/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
let admin = {authed:false, tab:'booking', view:'day', date:toISO(new Date())};
const ADMIN_PIN = '1234';

function renderAdmin(){
  if(!admin.authed){ renderAdminLogin(); return; }
  let main='';
  if(admin.tab==='booking') main=adminBooking();
  else if(admin.tab==='services') main=adminServices();
  else if(admin.tab==='barbers') main=adminBarbers();
  else if(admin.tab==='reports') main=adminReports();

  app().innerHTML = `
  <div class="wrap">
    <div class="page-head admin-head">
      <div><span class="eyebrow">Dashboard</span><h1>Admin Panel</h1><p class="admin-head-sub">Pantau booking, layanan, barber, dan performa harian KINGSMAN.</p></div>
      <div class="admin-head-actions">
        <button class="btn btn-ghost btn-sm" onclick="if(confirm('Kembalikan semua data ke kondisi dummy awal?')){resetStore();toast('Data dummy direset');renderAdmin()}">Reset Data</button>
        <button class="btn btn-ghost btn-sm" onclick="admin.authed=false;renderAdmin()">Keluar</button>
      </div>
    </div>
    <div class="admin-shell">
      <aside class="admin-side">
        <div class="admin-side-brand">
          <div class="admin-side-mark">K</div>
          <div><b>KINGSMAN</b><span>Control Room</span></div>
        </div>
        <button class="tab ${admin.tab==='booking'?'active':''}" onclick="admin.tab='booking';renderAdmin()">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Booking</button>
        <button class="tab ${admin.tab==='services'?'active':''}" onclick="admin.tab='services';renderAdmin()">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg> Layanan</button>
        <button class="tab ${admin.tab==='barbers'?'active':''}" onclick="admin.tab='barbers';renderAdmin()">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg> Barber</button>
        <button class="tab ${admin.tab==='reports'?'active':''}" onclick="admin.tab='reports';renderAdmin()">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="M7 14l3-4 3 3 4-6"/></svg> Laporan</button>
      </aside>
      <div class="admin-main">${main}</div>
    </div>
  </div>`;
  syncAdminTabs();
}
function syncAdminTabs(){
  const side=document.querySelector('.admin-side');
  const active=document.querySelector('.admin-side .tab.active');
  if(!side||!active) return;
  requestAnimationFrame(()=>{
    const target = active.offsetLeft - (side.clientWidth - active.offsetWidth) / 2;
    side.scrollTo({left:Math.max(0,target),behavior:'smooth'});
  });
}
function renderAdminLogin(){
  app().innerHTML = `<div class="wrap">
    <div class="login-wrap panel">
      <div class="login-head">
        <div class="avatar avatar-login avatar-tone-default">K</div>
        <h3 class="login-title">Login Admin</h3>
        <p class="sub login-sub">Masuk untuk mengelola barbershop.</p>
      </div>
      <div class="field">
        <label>PIN Akses</label>
        <input id="pin" type="password" inputmode="numeric" placeholder="••••" onkeydown="if(event.key==='Enter')tryLogin()">
        <div class="err" id="pinErr">PIN salah.</div>
      </div>
      <button class="btn btn-gold btn-block" onclick="tryLogin()">Masuk</button>
      <p class="login-hint">Demo MVP — gunakan PIN <b class="text-gold">1234</b></p>
    </div>
  </div>`;
  setTimeout(()=>$('#pin')&&$('#pin').focus(),50);
}
function tryLogin(){
  if($('#pin').value===ADMIN_PIN){ admin.authed=true; renderAdmin(); toast('Selamat datang, Admin!'); }
  else { $('#f-pin')?.classList.add('invalid'); $('#pinErr').style.display='block'; $('#pin').value=''; $('#pin').focus(); }
}

/* ---- Admin: Booking ---- */
function adminBooking(){
  const stats = bookingStats();
  const toolbar = `
    <div class="toolbar">
      <div class="date-nav">
        <button class="icon-btn" onclick="shiftDate(-1)" aria-label="Tanggal sebelumnya">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span class="lbl">${admin.view==='day'? fmtDateLong(admin.date) : weekLabel(admin.date)}</span>
        <button class="icon-btn" onclick="shiftDate(1)" aria-label="Tanggal berikutnya">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
        <button class="btn btn-ghost btn-sm" onclick="admin.date=toISO(new Date());renderAdmin()">Hari Ini</button>
      </div>
      <div class="seg">
        <button class="${admin.view==='day'?'active':''}" onclick="admin.view='day';renderAdmin()">Harian</button>
        <button class="${admin.view==='week'?'active':''}" onclick="admin.view='week';renderAdmin()">Mingguan</button>
      </div>
    </div>`;
  const content = admin.view==='day' ? dayView() : weekView();
  return `
    <div class="stat-row">
      <div class="stat"><div class="l">Booking Hari Ini</div><div class="v">${stats.today}</div><div class="stat-note">Jadwal tanggal aktif</div></div>
      <div class="stat"><div class="l">Minggu Ini</div><div class="v">${stats.week}</div><div class="stat-note">Total 7 hari berjalan</div></div>
      <div class="stat"><div class="l">Dikonfirmasi</div><div class="v">${stats.confirmed}</div><div class="stat-note">Booking aktif</div></div>
      <div class="stat"><div class="l">Selesai</div><div class="v">${stats.done}</div><div class="stat-note">Layanan tuntas</div></div>
    </div>
    ${toolbar}${content}`;
}
function bookingStats(){
  const today=toISO(new Date());
  const wk=weekDates(today);
  const active = store.bookings.filter(b=>b.status!=='batal');
  return {
    today: store.bookings.filter(b=>b.date===today).length,
    week: store.bookings.filter(b=>wk.includes(b.date)).length,
    confirmed: store.bookings.filter(b=>b.status==='dikonfirmasi'||b.status==='menunggu').length,
    done: store.bookings.filter(b=>b.status==='selesai').length,
    active
  };
}
function dayView(){
  const list = store.bookings.filter(b=>b.date===admin.date).sort((a,b)=>a.time.localeCompare(b.time));
  if(!list.length) return `<div class="panel center empty-panel"><h3>Belum Ada Booking</h3><p class="text-muted">Tanggal ini masih kosong. Booking baru akan muncul di sini.</p></div>`;
  return `<div class="panel booking-list-panel">` + list.map(bk=>bookingRow(bk)).join('') + `</div>`;
}
function bookingRow(bk){
  const svc = bk.serviceIds.map(id=>getService(id)?.name).filter(Boolean).join(', ');
  const stCls = 'st-'+bk.status.replace(/\s/g,'-');
  const ratingHtml = bk.status==='selesai' && bk.rating ? `<div class="booking-rating">${stars(bk.rating)} <b>${ratingLabel(bk.rating)}</b>${bk.review?`<span>${esc(bk.review)}</span>`:''}</div>` : '';
  return `<div class="bk">
    <div class="time">${bk.time}</div>
    <div class="info">
      <b>${esc(bk.name)}</b> <span class="booking-code">${bk.code}</span>
      <div class="m">${esc(svc)} · ${esc(getBarber(bk.barberId)?.name||'-')} · ${esc(bk.phone)}</div>
      ${ratingHtml}
    </div>
    <span class="status ${stCls}">${bk.status}</span>
    <div class="bk-actions">
      ${bk.status!=='dikonfirmasi'?`<button onclick="setStatus('${bk.id}','dikonfirmasi')">Konfirmasi</button>`:''}
      ${bk.status!=='selesai'?`<button onclick="setStatus('${bk.id}','selesai')">Selesai</button>`:''}
      ${bk.status==='selesai'?`<button onclick="copyReviewLink('${bk.code}')">Link Ulasan</button>`:''}
      ${bk.status!=='no-show'?`<button onclick="setStatus('${bk.id}','no-show')">No-show</button>`:''}
      ${bk.status!=='batal'?`<button onclick="setStatus('${bk.id}','batal')">Batal</button>`:''}
    </div>
  </div>`;
}
function setStatus(id,status){
  const bk=store.bookings.find(b=>b.id===id); if(!bk) return;
  bk.status=status; saveStore(); renderAdmin();
  toast('Status → '+status);
}
function copyReviewLink(code){
  const url=location.href.split('#')[0]+'#/review?code='+encodeURIComponent(code);
  if(navigator.clipboard?.writeText){
    navigator.clipboard.writeText(url).then(()=>toast('Link ulasan disalin')).catch(()=>prompt('Salin link ulasan:',url));
  } else {
    prompt('Salin link ulasan:',url);
  }
}
function weekDates(iso){
  const d=parseISO(iso); const wd=(d.getDay()+6)%7; // Monday=0
  const mon=addDays(d,-wd);
  return Array.from({length:7},(_,i)=>toISO(addDays(mon,i)));
}
function weekLabel(iso){ const wk=weekDates(iso); const a=parseISO(wk[0]),b=parseISO(wk[6]); return a.getDate()+' '+MONTHS[a.getMonth()]+' – '+b.getDate()+' '+MONTHS[b.getMonth()]+' '+b.getFullYear(); }
function weekView(){
  const wk=weekDates(admin.date); const today=toISO(new Date());
  const cols=wk.map(iso=>{
    const d=parseISO(iso); const isToday=iso===today;
    const items=store.bookings.filter(b=>b.date===iso && b.status!=='batal').sort((a,b)=>a.time.localeCompare(b.time));
    const list=items.slice(0,4).map(b=>`<div class="wk-item"><b>${b.time}</b><span class="nm">${esc(b.name)}</span></div>`).join('');
    const more = items.length>4?`<div class="wk-count">+${items.length-4} lainnya</div>`:(items.length?`<div class="wk-count">${items.length} booking</div>`:`<div class="wk-count">—</div>`);
    return `<div class="wk-col ${isToday?'today':''}" onclick="admin.date='${iso}';admin.view='day';renderAdmin()">
      <div class="hd">${DAY_NAMES[d.getDay()]}<b>${d.getDate()}</b></div>${list}${more}</div>`;
  }).join('');
  return `<div class="week">${cols}</div><p class="week-help">Klik salah satu hari untuk melihat detail harian.</p>`;
}
function shiftDate(dir){
  const d=parseISO(admin.date);
  admin.date=toISO(addDays(d, admin.view==='week'? dir*7 : dir));
  renderAdmin();
}

/* ---- Admin: Services ---- */
function adminServices(){
  const rows=store.services.map(s=>`<tr>
    <td><div class="table-item"><span class="svc-icon svc-icon-sm">${ICONS[s.icon]||ICONS.cut}</span><div><b>${esc(s.name)}</b><div class="table-desc">${esc(s.desc)}</div></div></div></td>
    <td>${s.duration} mnt</td>
    <td class="num">${fmtIDR(s.price)}</td>
    <td><div class="row-actions">
      <button class="btn btn-ghost btn-sm" onclick="editService('${s.id}')">Edit</button>
      <button class="btn btn-ghost btn-sm" onclick="delService('${s.id}')">Hapus</button>
    </div></td>
  </tr>`).join('');
  return `<div class="panel">
    <div class="toolbar"><h3 class="panel-title">Kelola Layanan</h3>
      <button class="btn btn-gold btn-sm" onclick="editService(null)">+ Tambah Layanan</button></div>
    <div class="table-scroll"><table class="tbl"><thead><tr><th>Layanan</th><th>Durasi</th><th>Harga</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
}
function editService(id){
  const s = id?getService(id):{name:'',duration:30,price:50000,desc:'',icon:'cut'};
  const iconOpts=SERVICE_ICON_KEYS.map(k=>`<option value="${k}" ${s.icon===k?'selected':''}>${k}</option>`).join('');
  openModal(`<h3>${id?'Edit':'Tambah'} Layanan</h3>
    <div class="field"><label>Nama Layanan</label><input id="m-name" value="${esc(s.name)}"></div>
    <div class="two-col">
      <div class="field"><label>Durasi (menit)</label><input id="m-dur" type="number" min="5" step="5" value="${s.duration}"></div>
      <div class="field"><label>Harga (Rp)</label><input id="m-price" type="number" min="0" step="1000" value="${s.price}"></div>
    </div>
    <div class="field"><label>Ikon</label><select id="m-icon">${iconOpts}</select></div>
    <div class="field"><label>Deskripsi</label><textarea id="m-desc">${esc(s.desc)}</textarea></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn btn-gold" onclick="saveService('${id||''}')">Simpan</button>
    </div>`);
}
function saveService(id){
  const name=$('#m-name').value.trim();
  const dur=parseInt($('#m-dur').value)||0;
  const price=parseInt($('#m-price').value)||0;
  if(!name){ toast('Nama layanan wajib diisi','error'); return; }
  const data={name,duration:dur,price,icon:$('#m-icon').value,desc:$('#m-desc').value.trim()};
  if(id){ Object.assign(getService(id),data); }
  else { store.services.push({id:'s'+Date.now(),...data}); }
  saveStore(); closeModal(); renderAdmin(); toast('Layanan disimpan');
}
function delService(id){
  if(store.bookings.some(b=>b.serviceIds.includes(id))){
    toast('Layanan masih dipakai booking','error');
    return;
  }
  if(!confirm('Hapus layanan ini?')) return;
  store.services=store.services.filter(s=>s.id!==id); saveStore(); renderAdmin(); toast('Layanan dihapus');
}

/* ---- Admin: Barbers ---- */
function adminBarbers(){
  const cards=store.barbers.map(b=>`
    ${(()=>{
      const rating=barberDisplayRating(b);
      const ratingCount=barberRatingStats(b.id).count;
      return `
    <div class="card">
      <div class="barber-admin-head">
        <div class="avatar avatar-admin ${avatarToneClass(b.id)}">${b.initials}</div>
        <div><b class="barber-admin-name">${esc(b.name)}</b><div class="barber-admin-spec">"${esc(b.nickname)}" · ${esc(b.specialty)}</div>
        <div class="barber-admin-rating">${stars(rating)} ${ratingLabel(rating)}${ratingCount?` · ${ratingCount} ulasan`:''}</div></div>
      </div>
      <div class="barber-admin-meta barber-admin-work">Jam kerja: <b class="text-cream">${b.open.replace(':','.')} – ${b.close.replace(':','.')}</b></div>
      <div class="barber-admin-meta">Hari libur: ${b.daysOff.length?b.daysOff.map(d=>`<span class="pill-off">${DAY_NAMES[d]}</span>`).join(' '):'<b class="text-cream">Tidak ada</b>'}</div>
      <div class="row-actions row-actions-spaced">
        <button class="btn btn-ghost btn-sm" onclick="editBarber('${b.id}')">Edit Jadwal</button>
        <button class="btn btn-ghost btn-sm" onclick="delBarber('${b.id}')">Hapus</button>
      </div>
    </div>`;
    })()}`).join('');
  return `<div class="panel">
    <div class="toolbar"><h3 class="panel-title">Kelola Barber & Jam Kerja</h3>
      <button class="btn btn-gold btn-sm" onclick="editBarber(null)">+ Tambah Barber</button></div>
    <div class="grid admin-barber-grid">${cards}</div>
  </div>`;
}
function editBarber(id){
  const b = id?getBarber(id):{name:'',nickname:'',specialty:'',rating:4.5,open:'10:00',close:'21:00',daysOff:[0],initials:'?',color:'linear-gradient(150deg,#e6c56b,#9c7a2e)'};
  const days=[1,2,3,4,5,6,0].map(d=>`<button type="button" class="${b.daysOff.includes(d)?'on':''}" data-day="${d}" onclick="this.classList.toggle('on')">${DAY_NAMES[d]}</button>`).join('');
  openModal(`<h3>${id?'Edit':'Tambah'} Barber</h3>
    <div class="field"><label>Nama Lengkap</label><input id="m-bname" value="${esc(b.name)}"></div>
    <div class="two-col">
      <div class="field"><label>Nama Panggilan</label><input id="m-bnick" value="${esc(b.nickname)}"></div>
      <div class="field"><label>Rating</label><input id="m-brate" type="number" step="0.1" min="0" max="5" value="${b.rating}"></div>
    </div>
    <div class="field"><label>Spesialisasi</label><input id="m-bspec" value="${esc(b.specialty)}"></div>
    <div class="two-col">
      <div class="field"><label>Jam Masuk</label><input id="m-bopen" type="time" value="${b.open}"></div>
      <div class="field"><label>Jam Pulang</label><input id="m-bclose" type="time" value="${b.close}"></div>
    </div>
    <div class="field"><label>Hari Libur (klik untuk pilih)</label><div class="day-toggles" id="m-bdays">${days}</div></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn btn-gold" onclick="saveBarber('${id||''}')">Simpan</button>
    </div>`);
}
function saveBarber(id){
  const name=$('#m-bname').value.trim(); if(!name){ toast('Nama barber wajib diisi','error'); return; }
  const daysOff=[...document.querySelectorAll('#m-bdays button.on')].map(x=>parseInt(x.dataset.day));
  const initials=name.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
  const data={name,nickname:$('#m-bnick').value.trim(),specialty:$('#m-bspec').value.trim(),
    rating:parseFloat($('#m-brate').value)||4.5,open:$('#m-bopen').value||'10:00',close:$('#m-bclose').value||'21:00',daysOff,initials};
  if(id){ Object.assign(getBarber(id),data); }
  else { store.barbers.push({id:'b'+Date.now(),color:'linear-gradient(150deg,#e6c56b,#9c7a2e)',...data}); }
  saveStore(); closeModal(); renderAdmin(); toast('Barber disimpan');
}
function delBarber(id){
  if(!confirm('Hapus barber ini?')) return;
  store.barbers=store.barbers.filter(b=>b.id!==id); saveStore(); renderAdmin(); toast('Barber dihapus');
}

/* ---- Admin: Reports ---- */
function adminReports(){
  const total=store.bookings.length;
  const countedBookings=store.bookings.filter(b=>b.status!=='batal' && b.status!=='no-show');
  const ratingStats=customerRatingStats();
  const revenue=countedBookings.reduce((a,b)=>a+b.serviceIds.reduce((x,id)=>x+(getService(id)?.price||0),0),0);
  // popular services
  const cnt={};
  countedBookings.forEach(b=>b.serviceIds.forEach(id=>{cnt[id]=(cnt[id]||0)+1;}));
  const pop=Object.entries(cnt).map(([id,n])=>{
    const service=getService(id);
    return {name:service?.name||'Layanan tidak tersedia',n,missing:!service};
  }).sort((a,b)=>b.n-a.n || a.name.localeCompare(b.name)).slice(0,6);
  const maxN=Math.max(1,...pop.map(p=>p.n));
  const popRows=pop.map(p=>`<div class="popular-row">
    <div class="popular-line"><span class="${p.missing?'text-muted-2':''}">${esc(p.name)}</span><b class="text-gold">${p.n}x</b></div>
    <div class="popular-bar"><div class="popular-fill" style="width:${p.n/maxN*100}%"></div></div>
  </div>`).join('') || '<p class="text-muted">Belum ada data.</p>';
  // per-barber
  const bc={};
  countedBookings.forEach(b=>{bc[b.barberId]=(bc[b.barberId]||0)+1;});
  const barberRows=store.barbers.map(b=>`<tr><td><div class="table-item"><span class="avatar avatar-table ${avatarToneClass(b.id)}">${b.initials}</span>${esc(b.name)}</div></td><td class="num">${bc[b.id]||0}</td></tr>`).join('');
  const noShow=store.bookings.filter(b=>b.status==='no-show').length;
  const noShowRate= total? Math.round(noShow/total*100):0;
  const reviewRows=ratedBookings().sort((a,b)=>(b.ratedAt||0)-(a.ratedAt||0)).slice(0,5).map(b=>{
    const svc=b.serviceIds.map(id=>getService(id)?.name).filter(Boolean).join(', ');
    return `<div class="review-row">
      <div><b>${esc(b.name)}</b><span>${esc(svc)} · ${esc(getBarber(b.barberId)?.name||'-')}</span></div>
      <div class="review-stars">${stars(b.rating)} <b>${ratingLabel(b.rating)}</b></div>
      ${b.review?`<p>${esc(b.review)}</p>`:''}
    </div>`;
  }).join('') || '<p class="text-muted">Belum ada rating pelanggan.</p>';
  return `
    <div class="stat-row report-stat-row">
      <div class="stat"><div class="l">Total Booking</div><div class="v">${total}</div><div class="stat-note">Semua data tersimpan</div></div>
      <div class="stat"><div class="l">Estimasi Pendapatan</div><div class="v">${fmtIDR(revenue)}</div><div class="stat-note">Tidak termasuk batal/no-show</div></div>
      <div class="stat"><div class="l">Rating Pelanggan</div><div class="v">${ratingStats.average==null?'—':ratingLabel(ratingStats.average)+'★'}</div><div class="stat-note">${ratingStats.count||0} ulasan masuk</div></div>
      <div class="stat"><div class="l">Tingkat No-show</div><div class="v">${noShowRate}%</div><div class="stat-note">Dari total booking</div></div>
    </div>
    <div class="grid reports-grid">
      <div class="panel"><h3 class="report-title">Layanan Terpopuler</h3>${popRows}</div>
      <div class="panel"><h3 class="report-title">Booking per Barber</h3>
        <table class="tbl"><thead><tr><th>Barber</th><th>Booking dihitung</th></tr></thead><tbody>${barberRows}</tbody></table>
      </div>
      <div class="panel"><h3 class="report-title">Ulasan Pelanggan</h3>${reviewRows}</div>
    </div>`;
}

/* ---- Modal ---- */
function openModal(html){ $('#modal-root').innerHTML=`<div class="modal-back" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`; }
function closeModal(){ $('#modal-root').innerHTML=''; }
