/* ===== PESAN BINTANG: [judul, isi, posisi x%, posisi y%] ===== */
const PESAN = [
  ["Senyummu", "akan selalu terlihat bahagia dalam keadaan apapun.", 25, 10],
  ["Hatimu", "Tulus dan hangat, seperti langit malam yang menenangkan.", 25, 90],
  ["Semangatmu", "Bahkan di hari yang berat, kamu tetap mencoba. Itu keren.", 77.5, 12],
  ["Kamu", "Tidak perlu jadi bintang paling terang untuk jadi yang paling berkesan.", 80, 88]
];
const UCAPAN = "Akses diterima. Selamat datang di semestanya Kiran.";
const VOLUME = 0.6;

const $ = id => document.getElementById(id);
const bgm = $('bgm'), main = $('main');

/* Placeholder foto otomatis jika src masih kosong */
document.querySelectorAll('img[data-ph]').forEach(img => {
  if (img.getAttribute('src')) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#112240"/><path d="M200 170C206 220 220 234 270 240C220 246 206 260 200 310C194 260 180 246 130 240C180 234 194 220 200 170Z" fill="#fff" opacity=".8"/><text x="200" y="370" fill="#fff" font-family="serif" font-size="26" text-anchor="middle">${img.dataset.ph}</text></svg>`;
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
});

/* Suara + musik (harus dipicu oleh ketukan) */
function toast(t){ $('toast').textContent=t; $('toast').classList.add('on'); setTimeout(()=>$('toast').classList.remove('on'),3500); }

function speak(){
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(UCAPAN);
  u.lang = 'id-ID'; u.rate = .9;
  const voices = speechSynthesis.getVoices().filter(v => /^id|^in/i.test(v.lang));
  const v = voices.find(v => /google/i.test(v.name)) || voices[0];
  if (v) u.voice = v;
  u.onend = u.onerror = () => bgm.volume = VOLUME; // musik naik lagi setelah suara selesai
  speechSynthesis.speak(u);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

$('start').onclick = () => {
  bgm.volume = .15;
  bgm.play().catch(() => toast('Musik belum bisa diputar. Cek file musik.mp3'));
  speak();
  setTimeout(() => bgm.volume = VOLUME, 6000); // cadangan jika onend tidak terpanggil
  $('welcome').classList.add('gone');
  $('mute').style.display = 'grid';
  main.scrollTop = 0;
  setTimeout(() => main.firstElementChild.classList.add('show'), 600);
  observe();
};
$('mute').onclick = () => { bgm.muted = !bgm.muted; $('mute').classList.toggle('off', bgm.muted); };

/* Fade-in tiap section */
let io;
function observe(){
  if (io) return;
  io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), {root:main, threshold:.4});
  setTimeout(() => document.querySelectorAll('section').forEach(s => io.observe(s)), 600);
}

/* Konstelasi */
const opened = new Set();
PESAN.forEach(([title, text, x, y], i) => {
  const b = document.createElement('button');
  b.className = 'node'; b.style.cssText = `left:${x}%;top:${y}%;animation-delay:${i*.5}s`;
  b.setAttribute('aria-label', 'Bintang ' + (i+1));
  b.innerHTML = '<svg class="star"><use href="#s"/></svg>';
  b.onclick = () => {
    opened.add(i); b.classList.add('open');
    $('popTitle').textContent = title; $('popText').textContent = text;
    $('pop').classList.add('on');
  };
  $('map').appendChild(b);
});
function closePop(){
  $('pop').classList.remove('on');
  const n = opened.size;
  $('count').textContent = n === PESAN.length ? 'Rasi huruf K sudah lengkap' : `${n} dari ${PESAN.length} bintang menyala`;
  if (n === PESAN.length) $('map').classList.add('done');
}
$('close').onclick = closePop;
$('pop').onclick = e => e.target === $('pop') && closePop();

/* Latar bintang berkelap-kelip + bintang jatuh */
const sky = $('sky'), met = $('meteor'), c = sky.getContext('2d'), m = met.getContext('2d');
let W, H, stars = [], meteors = [];
function resize(){
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  [sky, met].forEach(cv => { cv.width = W*d; cv.height = H*d; cv.getContext('2d').setTransform(d,0,0,d,0,0); });
  stars = Array.from({length:140}, () => ({x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.3+.2, p:Math.random()*7, s:Math.random()*.002+.0006}));
}
addEventListener('resize', resize); resize();

function draw(t){
  const g = c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#050505'); g.addColorStop(.65,'#0A192F'); g.addColorStop(1,'#112240');
  c.fillStyle = g; c.fillRect(0,0,W,H);
  c.fillStyle = '#fff';
  stars.forEach(s => {
    c.globalAlpha = .25 + .75*Math.abs(Math.sin(s.p + t*s.s));
    c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill();
  });
  c.globalAlpha = 1;
  m.clearRect(0,0,W,H);
  meteors = meteors.filter(k => k.y < H+100);
  meteors.forEach(k => {
    k.x -= k.v; k.y += k.v;
    const tr = m.createLinearGradient(k.x, k.y, k.x+k.l, k.y-k.l);
    tr.addColorStop(0,'#fff'); tr.addColorStop(1,'transparent');
    m.strokeStyle = tr; m.lineWidth = 1.5;
    m.beginPath(); m.moveTo(k.x,k.y); m.lineTo(k.x+k.l, k.y-k.l); m.stroke();
  });
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

$('rain').onclick = () => {
  for (let i=0; i<45; i++) meteors.push({x:Math.random()*(W+H), y:-Math.random()*H, v:Math.random()*5+5, l:Math.random()*60+40});
};

/* Ulangi dari layar pembuka */
$('again').onclick = () => {
  speechSynthesis?.cancel();
  bgm.pause(); bgm.currentTime = 0;
  opened.clear(); meteors = [];
  $('map').classList.remove('done');
  $('count').textContent = 'Sentuh keempat bintang';
  document.querySelectorAll('.node').forEach(n => n.classList.remove('open'));
  document.querySelectorAll('section').forEach(s => { s.classList.remove('show'); io.unobserve(s); });
  io = null;
  document.querySelector('.gallery').scrollLeft = 0;
  $('mute').style.display = 'none';
  $('welcome').classList.remove('gone');
  main.style.scrollBehavior = 'auto'; main.scrollTop = 0; main.style.scrollBehavior = '';
};
