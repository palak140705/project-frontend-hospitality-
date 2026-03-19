/* ═══════════════════════════════════════════
   DATA
═══════════════════════════════════════════ */
const HOSPITALS = [
  { id:1, name:"Apollo Hospitals",       city:"Mumbai",   spec:"Multi-Speciality",  st:"green",  g:210,i:24, o:50, v:3,  totalG:300,totalI:60,totalO:80,totalV:20, addr:"Sahar Road, Andheri East, Mumbai" },
  { id:2, name:"AIIMS Delhi",            city:"New Delhi",spec:"Government",         st:"yellow", g:45, i:8,  o:12, v:2,  totalG:200,totalI:40,totalO:40,totalV:15, addr:"Sri Aurobindo Marg, Ansari Nagar, New Delhi" },
  { id:3, name:"Fortis Memorial",        city:"Gurugram", spec:"Multi-Speciality",  st:"red",    g:0,  i:0,  o:2,  v:0,  totalG:260,totalI:50,totalO:60,totalV:18, addr:"Sector 44, Opposite HUDA City Centre, Gurugram" },
  { id:4, name:"Medanta — The Medicity", city:"Gurugram", spec:"Super-Speciality",  st:"green",  g:67, i:18, o:30, v:8,  totalG:350,totalI:80,totalO:100,totalV:25, addr:"CH Baktawar Singh Rd, Medanta, Gurugram" },
  { id:5, name:"Max Super Speciality",   city:"Delhi",    spec:"Super-Speciality",  st:"yellow", g:18, i:4,  o:9,  v:1,  totalG:160,totalI:35,totalO:45,totalV:12, addr:"Press Enclave Marg, Saket, New Delhi" },
  { id:6, name:"Kokilaben Dhirubhai",    city:"Mumbai",   spec:"Multi-Speciality",  st:"green",  g:120,i:32, o:44, v:12, totalG:380,totalI:70,totalO:90,totalV:22, addr:"Rao Saheb Achutrao Patwardhan Marg, Mumbai" },
];

const LOG_DATA = [
  { time:"10:42 AM", act:"General bed count updated",   det:"210 → 215 available",                   t:"green",  user:"Dr. Admin"          },
  { time:"10:30 AM", act:"ICU beds updated",             det:"26 → 24 (2 new admissions)",           t:"amber",  user:"Nurse Coordinator"  },
  { time:"09:58 AM", act:"Ventilator alert triggered",   det:"Count dropped to 3 — alert sent",      t:"red",    user:"System Auto"        },
  { time:"09:15 AM", act:"Oxygen bed count updated",     det:"48 → 50 available",                    t:"green",  user:"Dr. Admin"          },
  { time:"08:45 AM", act:"Daily reset completed",        det:"All counts synced with ward registers", t:"teal",   user:"System Auto"        },
  { time:"08:00 AM", act:"Morning audit completed",      det:"Shift handover update logged",         t:"green",  user:"Night Shift Lead"   },
  { time:"Yesterday 11:30 PM", act:"Emergency admission",det:"3 ICU beds occupied (trauma cases)",  t:"red",    user:"Emergency Dept"     },
  { time:"Yesterday 6:00 PM",  act:"General bed update", det:"198 → 210 available (discharges)",    t:"green",  user:"Dr. Admin"          },
];

/* ═══════════════════════════════════════════
   CURSOR DOT
═══════════════════════════════════════════ */
const dot = document.getElementById('cursorDot');
document.addEventListener('mousemove', e => {
  dot.style.left = e.clientX + 'px';
  dot.style.top  = e.clientY + 'px';
});

/* ═══════════════════════════════════════════
   CLOCK
═══════════════════════════════════════════ */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2,'0');
  const m = String(now.getMinutes()).padStart(2,'0');
  const s = String(now.getSeconds()).padStart(2,'0');
  const el = document.getElementById('navClock');
  if (el) el.textContent = `${h}:${m}:${s}`;
}
updateClock();
setInterval(updateClock, 1000);

/* ═══════════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════════ */
function animateCounter(el, target, duration = 1400) {
  let start = 0;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(step);
}

function runCounters() {
  const targets = [1284, 178, 89, 24];
  targets.forEach((t, i) => {
    const el = document.getElementById(`cnt-${i+1}`);
    if (el) animateCounter(el, t, 1600 + i * 200);
  });
}

/* ═══════════════════════════════════════════
   VIEW SWITCHING
═══════════════════════════════════════════ */
let currentFilter = 'all';

function switchView(viewId, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nl').forEach(b => b.classList.remove('active'));

  const view = document.getElementById(`view-${viewId}`);
  if (view) view.classList.add('active');
  if (btn) btn.classList.add('active');

  if (viewId === 'hospitals') renderHospList(HOSPITALS);
  if (viewId === 'home') setTimeout(runCounters, 300);
}

/* ═══════════════════════════════════════════
   RENDER HOSPITAL LIST
═══════════════════════════════════════════ */
const STATUS_COLORS = { green:'#22c55e', yellow:'#f59e0b', red:'#ef4444' };
const STATUS_CLASS  = { green:'sp-green', yellow:'sp-amber', red:'sp-red' };
const STATUS_LABEL  = { green:'Available', yellow:'Limited', red:'Full' };

function pct(v, t) { return Math.min(100, Math.round(v / t * 100)); }

function barColor(p) {
  return p > 50 ? 'linear-gradient(90deg,#22c55e,#4ade80)'
       : p > 20 ? 'linear-gradient(90deg,#f59e0b,#fcd34d)'
       :           'linear-gradient(90deg,#ef4444,#fb7185)';
}

function renderHospList(data) {
  const grid = document.getElementById('hospListGrid');
  if (!grid) return;

  if (!data.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--ink-4);font-size:.9rem">No hospitals match your search.</div>`;
    return;
  }

  grid.innerHTML = data.map((h, idx) => {
    const gp = pct(h.g, h.totalG), ip = pct(h.i, h.totalI);
    const op = pct(h.o, h.totalO), vp = pct(h.v, h.totalV);
    return `
    <div class="hlg-card" style="--card-clr:${STATUS_COLORS[h.st]};animation-delay:${idx * 0.06}s" onclick="openDetail(${h.id})">
      <div class="hlg-top">
        <div>
          <div class="hlg-name">${h.name}</div>
          <div class="hlg-city">📍 ${h.city} &nbsp;·&nbsp; ${h.spec}</div>
        </div>
        <span class="status-pill ${STATUS_CLASS[h.st]}">${STATUS_LABEL[h.st]}</span>
      </div>
      <div class="hlg-beds">
        <div class="hlg-bed-cell">
          <div class="hbc-type">🛏 General</div>
          <div class="hbc-num">${h.g}</div>
          <div class="hbc-bar"><div class="hbc-fill" style="width:${gp}%;background:${barColor(gp)}"></div></div>
        </div>
        <div class="hlg-bed-cell">
          <div class="hbc-type">💉 ICU</div>
          <div class="hbc-num">${h.i}</div>
          <div class="hbc-bar"><div class="hbc-fill" style="width:${ip}%;background:${barColor(ip)}"></div></div>
        </div>
        <div class="hlg-bed-cell">
          <div class="hbc-type">🫁 Oxygen</div>
          <div class="hbc-num">${h.o}</div>
          <div class="hbc-bar"><div class="hbc-fill" style="width:${op}%;background:${barColor(op)}"></div></div>
        </div>
        <div class="hlg-bed-cell">
          <div class="hbc-type">🔬 Vent.</div>
          <div class="hbc-num">${h.v}</div>
          <div class="hbc-bar"><div class="hbc-fill" style="width:${vp}%;background:${barColor(vp)}"></div></div>
        </div>
      </div>
      <div class="hlg-foot">
        <button class="btn-sm-teal" onclick="event.stopPropagation();openDetail(${h.id})">View Details</button>
        <button class="btn-sm-ghost" onclick="event.stopPropagation();openAdmissionModal()">Request Bed</button>
        <div class="upd-stamp"><div class="upd-dot"></div>Live</div>
      </div>
    </div>`;
  }).join('');
}

/* ═══════════════════════════════════════════
   OPEN DETAIL
═══════════════════════════════════════════ */
function openDetail(id) {
  const h = HOSPITALS.find(x => x.id === id);
  if (!h) return;

  document.getElementById('detName').textContent  = h.name;
  document.getElementById('detCity').textContent  = h.city;
  document.getElementById('detSpec').textContent  = h.spec;
  document.getElementById('detAddr').textContent  = h.addr;
  document.getElementById('detGen').textContent   = h.g;
  document.getElementById('detIcu').textContent   = h.i;
  document.getElementById('detOxy').textContent   = h.o;
  document.getElementById('detVent').textContent  = h.v;
  document.getElementById('detGenOf').textContent  = `of ${h.totalG}`;
  document.getElementById('detIcuOf').textContent  = `of ${h.totalI}`;
  document.getElementById('detOxyOf').textContent  = `of ${h.totalO}`;
  document.getElementById('detVentOf').textContent = `of ${h.totalV}`;

  // Color accent bar
  document.getElementById('detAccent').style.background = STATUS_COLORS[h.st];

  // Update ring progress
  const circumference = 2 * Math.PI * 24; // ≈ 150.8
  const rings = [
    { id:'ringGen',  val:h.g, total:h.totalG },
    { id:'ringIcu',  val:h.i, total:h.totalI },
    { id:'ringOxy',  val:h.o, total:h.totalO },
    { id:'ringVent', val:h.v, total:h.totalV },
  ];
  rings.forEach(r => {
    const el = document.getElementById(r.id);
    if (el) {
      const filled = (r.val / r.total) * circumference;
      el.setAttribute('stroke-dasharray', `${filled.toFixed(1)} ${circumference.toFixed(1)}`);
    }
  });

  switchView('detail', null);
}

/* ═══════════════════════════════════════════
   FILTER HOSPITALS
═══════════════════════════════════════════ */
function filterHospitals(q) {
  const filtered = HOSPITALS.filter(h =>
    h.name.toLowerCase().includes(q.toLowerCase()) ||
    h.city.toLowerCase().includes(q.toLowerCase())
  ).filter(h => currentFilter === 'all' || h.st === currentFilter);
  renderHospList(filtered);
}

function setFilter(btn, status) {
  document.querySelectorAll('.fc').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = status;
  const q = document.querySelector('.search-pill-input')?.value || '';
  filterHospitals(q);
}

/* ═══════════════════════════════════════════
   QUICK SEARCH (bento card)
═══════════════════════════════════════════ */
function quickSearch(q) {
  const results = document.getElementById('quickResults');
  if (!results) return;
  if (!q.trim()) { results.innerHTML = ''; return; }

  const matches = HOSPITALS.filter(h =>
    h.city.toLowerCase().includes(q.toLowerCase()) ||
    h.name.toLowerCase().includes(q.toLowerCase())
  );

  results.innerHTML = matches.slice(0, 3).map(h => `
    <div class="bcs-result-item" onclick="openDetail(${h.id})">
      <span style="font-weight:700">${h.name}</span>
      <span class="status-pill ${STATUS_CLASS[h.st]}" style="font-size:.6rem;padding:2px 8px">${STATUS_LABEL[h.st]}</span>
    </div>
  `).join('') || '<div style="font-size:.75rem;color:var(--ink-4);padding:8px">No results found</div>';
}

/* ═══════════════════════════════════════════
   PORTAL LOGIN / LOGOUT
═══════════════════════════════════════════ */
function doPortalLogin() {
  const e = document.getElementById('pEmail').value;
  const p = document.getElementById('pPass').value;
  if (!e || !p) { showToast('Please enter email and password','error'); return; }
  document.getElementById('portalLogin').style.display = 'none';
  document.getElementById('portalDash').style.display  = 'block';
  renderActivityFeed();
  showToast('Welcome back, Apollo Hospital! ✓','success');
}

function doPortalLogout() {
  document.getElementById('portalLogin').style.display = 'block';
  document.getElementById('portalDash').style.display  = 'none';
  document.getElementById('pEmail').value = '';
  document.getElementById('pPass').value  = '';
  showToast('Logged out successfully','info');
}

/* ═══════════════════════════════════════════
   PORTAL TAB SWITCH
═══════════════════════════════════════════ */
function switchPortalTab(tab, btn) {
  document.querySelectorAll('.portal-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ptb-tab').forEach(b => b.classList.remove('active'));
  document.getElementById(`ptab-${tab}`).classList.add('active');
  btn.classList.add('active');
}

/* ═══════════════════════════════════════════
   BED STEPPER (+ / - buttons)
═══════════════════════════════════════════ */
function stepVal(id, delta) {
  const el = document.getElementById(id);
  if (!el) return;
  const max = parseInt(el.max) || 9999;
  const min = parseInt(el.min) || 0;
  el.value = Math.max(min, Math.min(max, parseInt(el.value || 0) + delta));
  updateMiniBar(id);
}

function updateMiniBar(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const val = parseInt(el.value) || 0;
  const max = parseInt(el.max) || 300;
  const pct = Math.min(100, Math.round((val / max) * 100));
  const barId = id.replace('uf-','mb-');
  const bar = document.getElementById(barId);
  if (bar) bar.style.width = pct + '%';
}

document.querySelectorAll('.ufg-input').forEach(inp => {
  inp.addEventListener('input', () => updateMiniBar(inp.id));
});

/* ═══════════════════════════════════════════
   SAVE / RESET BEDS
═══════════════════════════════════════════ */
let savedBeds = { g:210, i:24, o:50, v:3 };

function saveBeds() {
  const g  = parseInt(document.getElementById('uf-gen').value)  || 0;
  const ic = parseInt(document.getElementById('uf-icu').value)  || 0;
  const o  = parseInt(document.getElementById('uf-oxy').value)  || 0;
  const v  = parseInt(document.getElementById('uf-vent').value) || 0;

  savedBeds = { g, i:ic, o, v };

  // Sync portal overview stats
  const el = (id, val) => { const e = document.getElementById(id); if(e) e.textContent = val; };
  el('p-avail', g + ic + o + v);
  el('p-icu',   ic);
  el('p-oxy',   o);
  el('p-vent',  v);

  // Sync table
  el('tbl-gen',  g);
  el('tbl-icu',  ic);
  el('tbl-oxy',  o);
  el('tbl-vent', v);

  const succ = document.getElementById('uaSuccess');
  if (succ) { succ.style.display = 'block'; setTimeout(() => succ.style.display = 'none', 3500); }
  showToast('✓ Bed counts published to dashboard','success');
}

function resetBeds() {
  document.getElementById('uf-gen').value  = savedBeds.g;
  document.getElementById('uf-icu').value  = savedBeds.i;
  document.getElementById('uf-oxy').value  = savedBeds.o;
  document.getElementById('uf-vent').value = savedBeds.v;
  ['uf-gen','uf-icu','uf-oxy','uf-vent'].forEach(updateMiniBar);
  showToast('Reset to last saved values','info');
}

/* ═══════════════════════════════════════════
   INLINE TABLE EDIT
═══════════════════════════════════════════ */
function inlineEdit(btn, cellId, maxVal) {
  const cell = document.getElementById(cellId);
  if (!cell) return;

  const current = cell.textContent;
  cell.innerHTML = `<input type="number" value="${current}" min="0" max="${maxVal}" 
    style="width:60px;padding:3px 6px;border:1.5px solid var(--teal);border-radius:6px;font-family:'JetBrains Mono',monospace;font-size:.9rem;text-align:center;outline:none" 
    id="inline-${cellId}" onkeydown="if(event.key==='Enter')saveInline('${cellId}',${maxVal})" />`;
  btn.textContent = 'Save';
  btn.className = 'tbl-save';
  btn.onclick = () => saveInline(cellId, maxVal);
  const inp = document.getElementById(`inline-${cellId}`);
  if (inp) inp.focus();
}

function saveInline(cellId, maxVal) {
  const inp = document.getElementById(`inline-${cellId}`);
  if (!inp) return;
  let val = parseInt(inp.value);
  val = Math.max(0, Math.min(maxVal, isNaN(val) ? 0 : val));
  const cell = document.getElementById(cellId);
  cell.textContent = val;
  // Reset button
  const row = cell.closest('tr');
  const btn = row.querySelector('.tbl-save');
  btn.textContent = 'Edit';
  btn.className = 'tbl-edit';
  btn.onclick = () => inlineEdit(btn, cellId, maxVal);
  showToast(`Updated to ${val} beds ✓`,'success');
}

/* ═══════════════════════════════════════════
   ACTIVITY FEED
═══════════════════════════════════════════ */
function renderActivityFeed() {
  const feed = document.getElementById('activityFeed');
  if (!feed) return;
  const colorMap = { green:'var(--green)', amber:'var(--amber)', red:'var(--red)', teal:'var(--teal)' };
  const badgeMap = { green:'tbl-green', amber:'tbl-amber', red:'tbl-red', teal:'tbl-green' };

  feed.innerHTML = LOG_DATA.map((a, i) => `
    <div class="af-item" style="animation-delay:${i * 0.06}s">
      <div class="af-left">
        <div class="af-dot" style="background:${colorMap[a.t]};box-shadow:0 0 8px ${colorMap[a.t]}"></div>
        ${i < LOG_DATA.length - 1 ? '<div class="af-line"></div>' : ''}
      </div>
      <div class="af-body">
        <div class="af-action">${a.act}</div>
        <div class="af-meta"><span>${a.time}</span><span>by ${a.user}</span></div>
        <span class="af-badge tbl-badge ${badgeMap[a.t]}">${a.det}</span>
      </div>
    </div>`).join('');
}

/* ═══════════════════════════════════════════
   ADMISSION MODAL
═══════════════════════════════════════════ */
let currentStep = 1;

function openAdmissionModal() {
  currentStep = 1;
  showStep(1);
  document.getElementById('admissionModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAdmissionModal() {
  document.getElementById('admissionModal').classList.remove('open');
  document.body.style.overflow = '';
  // Reset form
  setTimeout(() => {
    currentStep = 1;
    showStep(1);
    document.querySelectorAll('.mf-input').forEach(i => {
      if (i.tagName === 'SELECT') i.selectedIndex = 0;
      else i.value = '';
    });
    document.getElementById('mf-terms').checked = false;
  }, 400);
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('admissionModal')) closeAdmissionModal();
}

function showStep(n) {
  // Step content
  for (let i = 1; i <= 4; i++) {
    const sc = document.getElementById(`msc${i}`);
    if (sc) sc.classList.toggle('active', i === n);
  }
  // Step indicators (1-3)
  for (let i = 1; i <= 3; i++) {
    const ms = document.getElementById(`ms${i}`);
    if (!ms) continue;
    ms.classList.remove('active','done');
    if (i < n) ms.classList.add('done');
    else if (i === n) ms.classList.add('active');
  }
  // Lines
  document.querySelectorAll('.ms-line').forEach((l, i) => {
    l.classList.toggle('done', i < n - 1);
  });
  // Success check icon text
  if (n <= 3) {
    document.querySelectorAll('.ms-step').forEach((ms, i) => {
      if (i < n - 1) ms.querySelector('span').textContent = '✓';
      else ms.querySelector('span').textContent = i + 1;
    });
  }
  currentStep = n;
}

function nextStep(n) {
  // Validate current step before proceeding
  if (n > currentStep) {
    if (currentStep === 1) {
      const name = document.getElementById('mf-name').value.trim();
      const age  = document.getElementById('mf-age').value.trim();
      const phone = document.getElementById('mf-phone').value.trim();
      const gender = document.getElementById('mf-gender').value;
      if (!name || !age || !phone || !gender) {
        showToast('Please fill all required fields (*)','error');
        return;
      }
    }
    if (currentStep === 2) {
      const hosp = document.getElementById('mf-hospital').value;
      const bed  = document.getElementById('mf-bedtype').value;
      const diag = document.getElementById('mf-diag').value.trim();
      if (!hosp || !bed || !diag) {
        showToast('Please fill all required fields (*)','error');
        return;
      }
      buildConfirmSummary();
    }
  }
  showStep(n);
}

function buildConfirmSummary() {
  const fields = [
    ['Patient Name',    document.getElementById('mf-name').value],
    ['Age',             document.getElementById('mf-age').value],
    ['Gender',          document.getElementById('mf-gender').value],
    ['Contact',         document.getElementById('mf-phone').value],
    ['Hospital',        document.getElementById('mf-hospital').value],
    ['Bed Type',        document.getElementById('mf-bedtype').value],
    ['Admission Type',  document.getElementById('mf-admtype').value],
    ['Diagnosis',       document.getElementById('mf-diag').value],
    ['Address',         document.getElementById('mf-addr').value || '—'],
    ['Allergies',       document.getElementById('mf-allergy').value || 'None'],
  ];
  document.getElementById('confirmSummary').innerHTML = fields.map(([l, v]) => `
    <div class="cs-row"><div class="cs-lbl">${l}</div><div class="cs-val">${v}</div></div>
  `).join('');
}

function submitAdmission() {
  if (!document.getElementById('mf-terms').checked) {
    showToast('Please accept the consent checkbox','error');
    return;
  }
  const ref = 'MP-' + Date.now().toString(36).toUpperCase().slice(-6);
  document.getElementById('ms-refno').textContent = ref;
  showStep(4);
}

/* ═══════════════════════════════════════════
   TOAST NOTIFICATIONS
═══════════════════════════════════════════ */
let toastTimer;
function showToast(msg, type = 'info') {
  clearTimeout(toastTimer);
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  runCounters();
  renderHospList(HOSPITALS);
  renderActivityFeed();

  // Attach input listeners for stepper mini bars
  ['uf-gen','uf-icu','uf-oxy','uf-vent'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => updateMiniBar(id));
  });
});
