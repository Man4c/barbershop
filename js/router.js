/* ============================================================
   ROUTER
   ============================================================ */
function go(path){ if(location.hash !== '#'+path) location.hash = path; else render(); }
var pendingScroll=null;
function goSection(id){
  pendingScroll=id;
  closeMenu();
  var path=(location.hash.replace(/^#/,'')||'/').split('?')[0];
  if(path!=='/'){ location.hash='/'; } else { render(); }
}
function setMenuOpen(open){
  const links=$('#navLinks');
  const burger=$('#burgerBtn');
  links?.classList.toggle('open', open);
  burger?.classList.toggle('open', open);
  burger?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
  const height = open && links ? links.scrollHeight : 0;
  document.body.style.setProperty('--mobile-menu-height', height + 'px');
}
function toggleMenu(){ setMenuOpen(!$('#navLinks')?.classList.contains('open')); }
function closeMenu(){ setMenuOpen(false); }
window.addEventListener('hashchange', render);
window.addEventListener('scroll', ()=>{
  if($('#navLinks')?.classList.contains('open')) closeMenu();
  updateSectionNav();
}, {passive:true});
document.addEventListener('click', event=>{
  const links=$('#navLinks');
  const burger=$('#burgerBtn');
  if(!links?.classList.contains('open')) return;
  if(links.contains(event.target) || burger?.contains(event.target)) return;
  closeMenu();
});

function render(){
  closeMenu();
  const hash = location.hash.replace(/^#/,'') || '/';
  const [path] = hash.split('?');
  if(path==='/booking') renderBooking();
  else if(path==='/review') renderReview();
  else if(path==='/admin') renderAdmin();
  else renderLanding();
  highlightNav(path);
  applyDynamicStyles();
  initResultCarousel?.();
  const target=pendingScroll; pendingScroll=null;
  if(target){
    setTimeout(()=>scrollToSection(target), 280);
    return;
  }
  window.scrollTo(0,0);
}
function highlightNav(path){
  document.querySelectorAll('.nav-links a').forEach(a=>a.classList.remove('active'));
  const map={'/':'Beranda','/booking':'Booking Sekarang','/admin':'Admin'};
  document.querySelectorAll('.nav-links a').forEach(a=>{ if(a.textContent.trim()===map[path]) a.classList.add('active'); });
  if(path==='/') updateSectionNav();
}
function setActiveNav(label){
  document.querySelectorAll('.nav-links a').forEach(a=>{
    a.classList.toggle('active', a.textContent.trim()===label);
  });
}
function updateSectionNav(){
  const path=(location.hash.replace(/^#/,'')||'/').split('?')[0];
  if(path!=='/') return;
  const sections=[
    {id:'layanan',label:'Layanan'},
    {id:'barber',label:'Barber'},
    {id:'lokasi',label:'Lokasi'}
  ];
  const probeY=window.scrollY+120;
  let active='Beranda';
  sections.forEach(section=>{
    const el=document.getElementById(section.id);
    if(el && probeY>=el.offsetTop) active=section.label;
  });
  setActiveNav(active);
}
function scrollToSection(id){
  const el=document.getElementById(id);
  if(!el) return;
  const nav=document.querySelector('.nav');
  const offset=(nav?.offsetHeight || 66) + 18;
  const top=el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({top:Math.max(0, top), behavior:'smooth'});
  setTimeout(updateSectionNav, 360);
}
function applyDynamicStyles(){
  document.querySelectorAll('[data-width]').forEach(el=>{
    el.style.width = el.dataset.width + '%';
  });
}
