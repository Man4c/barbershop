/* ============================================================
   LANDING PAGE
   ============================================================ */
function renderLanding(){
  const ratingStats = customerRatingStats();
  const heroRating = ratingStats.average == null ? 'Baru' : `${ratingLabel(ratingStats.average)}★`;
  const ratingCaption = ratingStats.count ? `${ratingStats.count} ulasan pelanggan` : 'Menunggu ulasan';
  const barberCount = store.barbers.length;
  const serviceCount = store.services.length;
  const svc = store.services.map(s=>`
    <div class="card hoverable">
      <div class="svc-top">
        <div class="svc-icon">${ICONS[s.icon]||ICONS.cut}</div>
        <div class="svc-price">${fmtIDR(s.price)}</div>
      </div>
      <div class="svc-name">${esc(s.name)}</div>
      <div class="svc-desc">${esc(s.desc)}</div>
      <div class="svc-meta">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        ${s.duration} menit
      </div>
      <button class="btn btn-ghost btn-sm btn-block" onclick="startBooking('${s.id}')">Pilih Layanan</button>
    </div>`).join('');

  const barb = store.barbers.map(b=>`
    ${(()=>{
      const rating=barberDisplayRating(b);
      const customerCount=barberRatingStats(b.id).count;
      return `
    <div class="card barber-card hoverable">
      <div class="avatar ${avatarToneClass(b.id)}">${b.initials}</div>
      <h4>${esc(b.name)}</h4>
      <div class="spec">"${esc(b.nickname)}" · ${esc(b.specialty)}</div>
      <div class="stars">${stars(rating)} <span class="text-muted-2">${ratingLabel(rating)}</span></div>
      ${customerCount?`<div class="review-count">${customerCount} ulasan pelanggan</div>`:''}
      <div class="hrs">${b.open.replace(':','.')} – ${b.close.replace(':','.')} WITA · Libur: ${b.daysOff.map(d=>DAY_NAMES[d]).join(', ')||'-'}</div>
    </div>`;
    })()}`).join('');

  const today = new Date().getDay();
  const hoursRows = store.barbers.length ? buildHoursTable(today) : '';
  const openStatus = shopOpenStatus();

  app().innerHTML = `
  <!-- HERO -->
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <span class="eyebrow">Premium Barbershop · Sejak 2018</span>
        <h1>Tampil Tajam,<span class="gold">Percaya Diri.</span></h1>
        <p class="tag">Potongan presisi oleh barber berpengalaman. Booking online dalam hitungan detik — tanpa antre, tanpa ribet.</p>
        <div class="hero-actions">
          <a class="btn btn-gold" onclick="go('/booking')">Booking Sekarang
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
          <a class="btn btn-ghost" href="#layanan" onclick="event.preventDefault();goSection('layanan')">Lihat Layanan</a>
        </div>
        <div class="hero-stats">
          <div class="s"><b>${heroRating}</b><span>${ratingCaption}</span></div>
          <div class="s"><b>${barberCount}</b><span>Barber profesional</span></div>
          <div class="s"><b>${serviceCount}</b><span>Layanan premium</span></div>
        </div>
      </div>
      <div class="hero-media">
        <img src="assets/images/hero-barbershop.png" alt="Interior premium KINGSMAN Barbershop">
        <div class="hero-card">
          <h3>KINGSMAN Barbershop</h3>
          <div class="hero-open-row"><span class="${openStatus.className}"><span class="dot"></span> ${openStatus.label}</span></div>
          <div class="row"><span>Haircut Classic</span><b>Rp 50.000</b></div>
          <div class="row"><span>Haircut + Beard</span><b>Rp 75.000</b></div>
          <div class="row"><span>Premium Package</span><b>Rp 120.000</b></div>
          <a class="btn btn-gold btn-block hero-card-cta" onclick="go('/booking')">Amankan Kursi Kamu</a>
        </div>
      </div>
    </div>
  </section>

  <!-- LAYANAN -->
  <section class="section section-compact-top" id="layanan">
    <div class="wrap">
      <div class="center section-heading">
        <span class="eyebrow eyebrow-center">Layanan & Harga</span>
        <h2 class="h2">Pilih Perawatanmu</h2>
        <p class="lead">Semua layanan termasuk konsultasi gaya, cuci, dan finishing pomade premium.</p>
      </div>
      <div class="grid grid-svc">${svc}</div>
    </div>
  </section>

  <!-- HASIL POTONGAN -->
  <section class="section section-gallery">
    <div class="wrap">
      <div class="section-heading-left">
        <span class="eyebrow">Hasil Potongan</span>
        <h2 class="h2">Detail Rapi dari Setiap Sudut</h2>
        <p class="lead">Fade bersih, tekstur natural, dan finishing yang siap langsung jalan.</p>
      </div>
      <div class="result-gallery">
        <article class="result-card">
          <img src="assets/images/haircut-result-1.jpg" alt="Hasil potongan low fade dengan textured top">
          <div class="result-caption">
            <b>Low Fade Textured</b>
            <span>Transisi halus dengan volume natural di bagian atas.</span>
          </div>
        </article>
        <article class="result-card">
          <img src="assets/images/haircut-result-2.jpg" alt="Hasil potongan mid fade dengan quiff rapi">
          <div class="result-caption">
            <b>Mid Fade Quiff</b>
            <span>Line up bersih dan styling ringan untuk tampilan tegas.</span>
          </div>
        </article>
      </div>
      <div class="result-carousel-controls" aria-label="Kontrol galeri hasil potongan">
        <button class="result-nav" type="button" onclick="moveResultSlide(-1)" aria-label="Hasil sebelumnya">‹</button>
        <div class="result-dots" aria-hidden="true">
          <button class="active" type="button" onclick="goResultSlide(0)"></button>
          <button type="button" onclick="goResultSlide(1)"></button>
        </div>
        <button class="result-nav" type="button" onclick="moveResultSlide(1)" aria-label="Hasil berikutnya">›</button>
      </div>
    </div>
  </section>

  <!-- BARBER -->
  <section class="section section-subtle" id="barber">
    <div class="wrap">
      <div class="center section-heading">
        <span class="eyebrow eyebrow-center">Tim Kami</span>
        <h2 class="h2">Barber Berpengalaman</h2>
        <p class="lead">Pilih barber favoritmu, atau serahkan pada siapa saja yang tersedia.</p>
      </div>
      <div class="grid grid-barber">${barb}</div>
    </div>
  </section>

  <!-- LOKASI -->
  <section class="section" id="lokasi">
    <div class="wrap">
      <div class="section-heading-left">
        <span class="eyebrow">Kunjungi Kami</span>
        <h2 class="h2">Lokasi & Jam Operasional</h2>
      </div>
      <div class="loc-grid">
        <div class="card">
          <div class="info-line">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
            <div><b class="text-cream">Jl. Sultan Hasanuddin No. 88</b><br>Sungguminasa, Kec. Somba Opu, Kab. Gowa, Sulawesi Selatan 92111</div>
          </div>
          <div class="info-line">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>
            <div>WhatsApp / Telepon<br><b class="text-cream">0812-3456-7890</b></div>
          </div>
          <div class="info-line">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <div>Buka setiap hari<br><b class="text-cream">10.00 – 21.00 WITA</b> (jadwal tiap barber dapat berbeda)</div>
          </div>
          <a class="btn btn-ghost btn-sm btn-map" onclick="toast('Integrasi peta Google Maps menyusul di fase berikutnya')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
            Buka di Google Maps
          </a>
        </div>
        <div class="interior-photo">
          <img src="assets/images/interior.jpg" alt="Interior KINGSMAN Barbershop">
          <div class="interior-caption">
            <b>KINGSMAN Barbershop</b>
            <span>Interior nyaman dengan station premium dan suasana tenang.</span>
          </div>
        </div>
      </div>
      <div class="card hours-card">
        <h3 class="card-title-sm">Jam Operasional</h3>
        <table class="hours-table">${hoursRows}</table>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="section section-no-top">
    <div class="wrap">
      <div class="card center cta-card">
        <h2 class="h2">Siap Tampil Lebih Tajam?</h2>
        <p class="lead cta-lead">Booking kurang dari 2 menit. Pilih layanan, barber, dan jam — kami siapkan kursinya.</p>
        <a class="btn btn-gold btn-lg" onclick="go('/booking')">Booking Sekarang</a>
      </div>
    </div>
  </section>`;
}
function initResultCarousel(){
  const gallery=document.querySelector('.result-gallery');
  if(!gallery || gallery.dataset.carouselBound) return;
  gallery.dataset.carouselBound='true';
  gallery.addEventListener('scroll', syncResultDots, {passive:true});
  syncResultDots();
}
function resultCards(){ return [...document.querySelectorAll('.result-card')]; }
function currentResultIndex(){
  const gallery=document.querySelector('.result-gallery');
  const cards=resultCards();
  if(!gallery || !cards.length) return 0;
  return Math.round(gallery.scrollLeft / Math.max(1, cards[0].offsetWidth));
}
function goResultSlide(index){
  const gallery=document.querySelector('.result-gallery');
  const cards=resultCards();
  if(!gallery || !cards.length) return;
  const next=Math.max(0, Math.min(index, cards.length-1));
  gallery.scrollTo({left:cards[next].offsetLeft-gallery.offsetLeft, behavior:'smooth'});
  setTimeout(syncResultDots, 260);
}
function moveResultSlide(dir){ goResultSlide(currentResultIndex()+dir); }
function syncResultDots(){
  const index=currentResultIndex();
  document.querySelectorAll('.result-dots button').forEach((dot,i)=>dot.classList.toggle('active', i===index));
}
function buildHoursTable(todayWd){
  // representative hours: earliest open -> latest close per weekday, marking barber days off
  const rows=[];
  for(let wd=1; wd<=7; wd++){ const d = wd%7; // order Sen..Min
    const working = store.barbers.filter(b=>!b.daysOff.includes(d));
    const cls = d===todayWd ? ' class="today"' : '';
    let val;
    if(!working.length) val='Tutup';
    else{
      const open = working.map(b=>b.open).sort()[0];
      const close = working.map(b=>b.close).sort().reverse()[0];
      val = open.replace(':','.')+' – '+close.replace(':','.')+' WITA';
    }
    rows.push(`<tr${cls}><td>${DAY_FULL[d]}${d===todayWd?' · <span class="today-label">Hari ini</span>':''}</td><td>${val}</td></tr>`);
  }
  return rows.join('');
}
function startBooking(serviceId){ draft.serviceIds=[serviceId]; draft.step=2; go('/booking'); }
