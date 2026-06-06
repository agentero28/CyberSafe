// ─── CyberShield App ─────────────────────────────────────────────────────────
// Lokale opslag keys
const KEYS = {
  vault:    'cybershield_vault',
  master:   'cybershield_master_hash',
  accounts: 'cybershield_accounts',
  privacy:  'cybershield_privacy',
  score:    'cybershield_score_data',
};

// ─── State ───────────────────────────────────────────────────────────────────
let vaultUnlocked = false;
let vaultEntries  = [];
let accountsList  = [];
let currentMasterKey = '';

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHamburger();
  loadAccounts();
  renderTips();
  renderVPN();
  renderPrivacyChecklist();
  detectAdBlocker();
  updateDashboard();
  setDailyTip();
  calculateScore();
});

// ─── Navigation ───────────────────────────────────────────────────────────────
function initNav() {
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      goTo(page);
      // Close sidebar on mobile
      document.getElementById('sidebar').classList.remove('open');
    });
  });
}

function goTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
}

function initHamburger() {
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// ─── Daily Tip ────────────────────────────────────────────────────────────────
const DAILY_TIPS = [
  "Gebruik nooit hetzelfde wachtwoord op meerdere sites.",
  "Zet tweefactorauthenticatie aan op al je accounts.",
  "Klik nooit zomaar op links in e-mails — controleer de afzender altijd.",
  "Update je apparaten regelmatig om beveiligingslekken te dichten.",
  "Gebruik een VPN op openbare wifi-netwerken.",
  "Maak regelmatig een backup van je belangrijke bestanden.",
  "Gebruik een adblocker zoals uBlock Origin in je browser.",
  "Controleer regelmatig je bankafschriften op verdachte transacties.",
  "Gebruik altijd HTTPS-websites (slotje in de adresbalk).",
  "Wees voorzichtig met wat je deelt op sociale media.",
];
function setDailyTip() {
  const day = new Date().getDay();
  document.getElementById('dailyTip').textContent = DAILY_TIPS[day % DAILY_TIPS.length];
}

// ─── Ad Blocker Detection ─────────────────────────────────────────────────────
async function detectAdBlocker() {
  let detected = false;
  try {
    const testUrl = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
    const res = await fetch(testUrl, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
    detected = false;
  } catch {
    detected = true;
  }
  // Extra check via element
  const el = document.createElement('div');
  el.className = 'ad ads adsbox doubleclick ad-placement carbon-ads';
  el.style = 'position:absolute;top:-999px;left:-999px;width:1px;height:1px;';
  document.body.appendChild(el);
  await new Promise(r => setTimeout(r, 100));
  if (el.offsetHeight === 0) detected = true;
  document.body.removeChild(el);

  const el2 = document.getElementById('adblockStatus');
  if (el2) {
    el2.textContent = detected ? '✓ Actief gedetecteerd' : '✗ Niet gedetecteerd';
    el2.style.color  = detected ? 'var(--green)' : 'var(--red)';
  }
  window._adBlockDetected = detected;
  return detected;
}

// ─── Leak Check — directe links met e-mail vooringevuld ──────────────────────
function checkLeak() {
  const email = document.getElementById('leakEmail').value.trim();
  if (!email || !email.includes('@')) { showToast('Voer een geldig e-mailadres in', 'error'); return; }

  const resultEl = document.getElementById('leakResult');
  resultEl.className = 'leak-result leak-warning';
  resultEl.classList.remove('hidden');

  // De HIBP API vereist een betaalde sleutel voor directe browserverzoeken.
  // We openen de officiële pagina's met het e-mailadres al ingevuld — één klik.
  resultEl.innerHTML = `
    <strong>🔍 Klik hieronder om "${escHtml(email)}" te controleren:</strong>
    <br><small style="opacity:0.6;display:block;margin:0.4rem 0 0.9rem">De links openen met jouw e-mailadres al ingevuld — gratis en betrouwbaar.</small>

    <div style="display:flex;flex-direction:column;gap:0.6rem">
      <a href="https://haveibeenpwned.com/account/${encodeURIComponent(email)}" target="_blank"
         style="display:flex;align-items:center;gap:0.75rem;color:var(--text);text-decoration:none;padding:0.85rem 1rem;background:rgba(0,200,255,0.07);border-radius:8px;border:1px solid rgba(0,200,255,0.25);transition:all 0.2s"
         onmouseover="this.style.background='rgba(0,200,255,0.14)'" onmouseout="this.style.background='rgba(0,200,255,0.07)'">
        <span style="font-size:1.3rem">🏆</span>
        <div>
          <div style="font-weight:700;color:var(--accent)">Have I Been Pwned</div>
          <div style="font-size:0.78rem;opacity:0.6">Meest complete & betrouwbare database wereldwijd</div>
        </div>
        <span style="margin-left:auto;opacity:0.5">→</span>
      </a>

      <a href="https://monitor.mozilla.org/" target="_blank"
         style="display:flex;align-items:center;gap:0.75rem;color:var(--text);text-decoration:none;padding:0.85rem 1rem;background:rgba(0,200,255,0.07);border-radius:8px;border:1px solid rgba(0,200,255,0.25);transition:all 0.2s"
         onmouseover="this.style.background='rgba(0,200,255,0.14)'" onmouseout="this.style.background='rgba(0,200,255,0.07)'">
        <span style="font-size:1.3rem">🦊</span>
        <div>
          <div style="font-weight:700;color:var(--accent)">Firefox Monitor</div>
          <div style="font-size:0.78rem;opacity:0.6">Gratis, stuur ook e-mail alerts bij nieuwe lekken</div>
        </div>
        <span style="margin-left:auto;opacity:0.5">→</span>
      </a>

      <a href="https://breachdirectory.org/?query=${encodeURIComponent(email)}" target="_blank"
         style="display:flex;align-items:center;gap:0.75rem;color:var(--text);text-decoration:none;padding:0.85rem 1rem;background:rgba(0,200,255,0.07);border-radius:8px;border:1px solid rgba(0,200,255,0.25);transition:all 0.2s"
         onmouseover="this.style.background='rgba(0,200,255,0.14)'" onmouseout="this.style.background='rgba(0,200,255,0.07)'">
        <span style="font-size:1.3rem">🛡️</span>
        <div>
          <div style="font-weight:700;color:var(--accent)">Breach Directory</div>
          <div style="font-size:0.78rem;opacity:0.6">Toont ook gedeeltelijk gelekte wachtwoorden</div>
        </div>
        <span style="margin-left:auto;opacity:0.5">→</span>
      </a>

      <a href="https://www.dehashed.com/search?query=${encodeURIComponent(email)}" target="_blank"
         style="display:flex;align-items:center;gap:0.75rem;color:var(--text);text-decoration:none;padding:0.85rem 1rem;background:rgba(0,200,255,0.07);border-radius:8px;border:1px solid rgba(0,200,255,0.25);transition:all 0.2s"
         onmouseover="this.style.background='rgba(0,200,255,0.14)'" onmouseout="this.style.background='rgba(0,200,255,0.07)'">
        <span style="font-size:1.3rem">🔎</span>
        <div>
          <div style="font-weight:700;color:var(--accent)">DeHashed</div>
          <div style="font-size:0.78rem;opacity:0.6">Uitgebreide zoekopdrachten (gratis preview)</div>
        </div>
        <span style="margin-left:auto;opacity:0.5">→</span>
      </a>
    </div>

    <div style="margin-top:1rem;padding:0.75rem;background:rgba(255,204,0,0.08);border:1px solid rgba(255,204,0,0.2);border-radius:8px;font-size:0.8rem;color:var(--yellow)">
      💡 <strong>Tip:</strong> Sla je resultaat op in de app door na het checken het account toe te voegen via <em>Account Beheer</em>.
    </div>`;

  document.getElementById('leakStatus').textContent = '✓ Links geopend';
  calculateScore();
}

function showLeakSafe(el, email) {
  el.className = 'leak-result leak-safe';
  el.innerHTML = `✅ <strong>Goed nieuws!</strong> "${escHtml(email)}" is niet gevonden in bekende datalekken.<br><br>
    <small>Controleer regelmatig voor de meest actuele informatie.</small>`;
  const s = document.getElementById('leakStatus');
  if (s) s.textContent = '✓ Geen lekken gevonden';
  window._leakFound = false;
}

function showLeakDanger(el, email, count) {
  el.className = 'leak-result leak-danger';
  el.innerHTML = `🚨 <strong>Waarschuwing!</strong> "${escHtml(email)}" is gevonden in <strong>${count} lek(ken)</strong>.<br><br>
    <strong>Doe dit meteen:</strong><br>
    • Verander het wachtwoord op alle betrokken sites<br>
    • Zet tweefactorauthenticatie (2FA) aan<br>
    • Controleer je accounts op verdachte activiteit<br><br>
    <a href="https://haveibeenpwned.com/account/${encodeURIComponent(email)}" target="_blank" style="color:var(--red)">
      Bekijk details op haveibeenpwned.com →
    </a>`;
  const s = document.getElementById('leakStatus');
  if (s) s.textContent = `⚠ ${count} lek(ken) gevonden`;
  window._leakFound = true;
}

// ─── Password Leak Check (k-anonymity — wachtwoord verlaat NOOIT het apparaat) ─
async function checkPasswordLeak() {
  const pw = document.getElementById('leakPassword').value;
  if (!pw) { showToast('Voer een wachtwoord in', 'error'); return; }

  const resultEl = document.getElementById('pwLeakResult');
  resultEl.className = 'leak-result leak-warning';
  resultEl.classList.remove('hidden');
  resultEl.textContent = '⏳ Controleren...';

  try {
    // SHA-1 hash van het wachtwoord
    const msgBuffer = new TextEncoder().encode(pw);
    const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
    const hashArray  = Array.from(new Uint8Array(hashBuffer));
    const hashHex    = hashArray.map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase();

    const prefix  = hashHex.slice(0, 5);
    const suffix  = hashHex.slice(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    if (!response.ok) throw new Error('API fout');

    const text  = await response.text();
    const lines = text.split('\n');
    const found = lines.find(l => l.startsWith(suffix));

    if (found) {
      const count = found.split(':')[1]?.trim();
      resultEl.className = 'leak-result leak-danger';
      resultEl.innerHTML = `🚨 <strong>Dit wachtwoord is gelekt!</strong><br>Het is <strong>${parseInt(count).toLocaleString('nl-NL')} keer</strong> gevonden in bekende lekken.<br><br>Gebruik dit wachtwoord <strong>nooit meer</strong> — genereer een nieuw sterk wachtwoord.`;
    } else {
      resultEl.className = 'leak-result leak-safe';
      resultEl.innerHTML = `✅ <strong>Niet gevonden in bekende lekken.</strong><br>Dit wachtwoord staat niet in de HIBP database — maar controleer ook de sterkte hieronder!`;
    }
  } catch(err) {
    resultEl.className = 'leak-result leak-warning';
    resultEl.textContent = `⚠ Kan niet verbinden met de API. Controleer je internetverbinding.`;
  }
}

// ─── Password Strength Analyzer ───────────────────────────────────────────────
const COMMON_PASSWORDS = ['password','123456','qwerty','abc123','letmein','welcome',
  'monkey','dragon','master','admin','login','pass','test','1234','wachtwoord'];

function analyzePassword() {
  const pw = document.getElementById('pwInput').value;
  if (!pw) {
    resetStrength(); return;
  }

  let score = 0;
  const checks = {
    length:   pw.length >= 12,
    upper:    /[A-Z]/.test(pw),
    lower:    /[a-z]/.test(pw),
    number:   /[0-9]/.test(pw),
    special:  /[^A-Za-z0-9]/.test(pw),
    nocommon: !COMMON_PASSWORDS.includes(pw.toLowerCase()),
  };

  Object.values(checks).forEach(v => v && score++);

  // Extra points for length
  if (pw.length >= 16) score += 0.5;
  if (pw.length >= 20) score += 0.5;

  const pct  = Math.min(100, Math.round((score / 7) * 100));
  const fill = document.getElementById('strengthFill');
  fill.style.width = `${pct}%`;

  let label, color;
  if (pct < 30) { label = 'Zeer Zwak'; color = '#ff3366'; }
  else if (pct < 50) { label = 'Zwak'; color = '#ff6633'; }
  else if (pct < 70) { label = 'Matig'; color = '#ffcc00'; }
  else if (pct < 90) { label = 'Sterk'; color = '#00cc66'; }
  else               { label = 'Zeer Sterk'; color = '#00ff88'; }

  fill.style.background = `linear-gradient(90deg, ${color}88, ${color})`;
  document.getElementById('strengthLabel').textContent = label;
  document.getElementById('strengthLabel').style.color = color;

  // Check items
  Object.entries(checks).forEach(([key, pass]) => {
    const el = document.getElementById(`check-${key}`);
    if (el) {
      el.className = `check-item ${pass ? 'pass' : 'fail'}`;
      el.querySelector('.check-icon').textContent = pass ? '●' : '○';
    }
  });

  // Time to crack estimate
  document.getElementById('timeToCrack').style.display = 'flex';
  document.getElementById('ttcValue').textContent = estimateCrackTime(pw, pct);
  document.getElementById('pwDetails').style.display = 'grid';
}

function estimateCrackTime(pw, score) {
  const len = pw.length;
  const charset = 
    (/[a-z]/.test(pw) ? 26 : 0) +
    (/[A-Z]/.test(pw) ? 26 : 0) +
    (/[0-9]/.test(pw) ? 10 : 0) +
    (/[^A-Za-z0-9]/.test(pw) ? 32 : 0);

  const combinations = Math.pow(charset || 26, len);
  const guessesPerSec = 1e10; // 10 billion/sec (moderne GPU)
  const seconds = combinations / guessesPerSec / 2;

  if (seconds < 1)          return 'Minder dan 1 seconde';
  if (seconds < 60)         return `${Math.round(seconds)} seconden`;
  if (seconds < 3600)       return `${Math.round(seconds/60)} minuten`;
  if (seconds < 86400)      return `${Math.round(seconds/3600)} uur`;
  if (seconds < 2592000)    return `${Math.round(seconds/86400)} dagen`;
  if (seconds < 31536000)   return `${Math.round(seconds/2592000)} maanden`;
  if (seconds < 3.15e9)     return `${Math.round(seconds/31536000)} jaar`;
  if (seconds < 3.15e12)    return `${Math.round(seconds/3.15e9)} duizend jaar`;
  if (seconds < 3.15e15)    return `${Math.round(seconds/3.15e12)} miljoen jaar`;
  return 'Praktisch onkraakbaar';
}

function resetStrength() {
  document.getElementById('strengthFill').style.width = '0';
  document.getElementById('strengthLabel').textContent = 'Typ een wachtwoord';
  document.querySelectorAll('.check-item').forEach(el => {
    el.className = 'check-item';
    el.querySelector('.check-icon').textContent = '○';
  });
  document.getElementById('ttcValue').textContent = '--';
}

function generatePassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}|;:,.<>?';
  let pw = '';
  const arr = new Uint8Array(20);
  crypto.getRandomValues(arr);
  arr.forEach(b => { pw += chars[b % chars.length]; });

  // Ensure all character types
  pw = pw.slice(0,17) +
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*26)] +
    '0123456789'[Math.floor(Math.random()*10)] +
    '!@#$%^&*'[Math.floor(Math.random()*8)];

  const el = document.getElementById('generatedPw');
  el.textContent = pw;
  el.classList.remove('hidden');
  el.title = 'Klik om te kopiëren';
  el.onclick = () => {
    navigator.clipboard.writeText(pw).then(() => showToast('Wachtwoord gekopieerd!', 'success'));
  };

  document.getElementById('pwInput').value = pw;
  analyzePassword();
}

// ─── Vault ────────────────────────────────────────────────────────────────────
async function hashPassword(pw) {
  const buf  = new TextEncoder().encode(pw + 'cybershield-salt-2024');
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
}

async function setupVault() {
  const pw = document.getElementById('masterPw').value;
  if (!pw || pw.length < 6) { showToast('Hoofdwachtwoord moet minstens 6 tekens zijn', 'error'); return; }
  const hash = await hashPassword(pw);
  localStorage.setItem(KEYS.master, hash);
  currentMasterKey = pw;
  vaultEntries = [];
  saveVaultToStorage();
  openVault();
  showToast('Kluis aangemaakt!', 'success');
}

async function unlockVault() {
  const pw   = document.getElementById('masterPw').value;
  const hash = await hashPassword(pw);
  const stored = localStorage.getItem(KEYS.master);
  if (!stored) { showToast('Stel eerst een hoofdwachtwoord in', 'error'); return; }
  if (hash !== stored) { showToast('Verkeerd hoofdwachtwoord', 'error'); return; }
  currentMasterKey = pw;
  loadVaultFromStorage();
  openVault();
}

function openVault() {
  vaultUnlocked = true;
  document.getElementById('vault-locked').classList.add('hidden');
  document.getElementById('vault-open').classList.remove('hidden');
  renderVaultEntries();
}

function lockVault() {
  vaultUnlocked = false;
  currentMasterKey = '';
  document.getElementById('vault-locked').classList.remove('hidden');
  document.getElementById('vault-open').classList.add('hidden');
  document.getElementById('masterPw').value = '';
}

function showAddEntry()  { document.getElementById('add-entry-form').classList.remove('hidden'); }
function hideAddEntry()  { document.getElementById('add-entry-form').classList.add('hidden');    }

function saveEntry() {
  const name  = document.getElementById('entryName').value.trim();
  const user  = document.getElementById('entryUser').value.trim();
  const pw    = document.getElementById('entryPw').value;
  const notes = document.getElementById('entryNotes').value.trim();
  if (!name || !pw) { showToast('Naam en wachtwoord zijn verplicht', 'error'); return; }

  // Simple XOR "encryption" with master key (voor lokale opslag — niet voor productie!)
  const encrypted = simpleEncrypt(pw, currentMasterKey);
  vaultEntries.push({ id: Date.now(), name, user, pw: encrypted, notes, created: new Date().toLocaleDateString('nl-NL') });
  saveVaultToStorage();
  renderVaultEntries();
  hideAddEntry();
  clearEntryForm();
  updateDashboard();
  calculateScore();
  showToast(`${name} toegevoegd aan kluis`, 'success');
}

function clearEntryForm() {
  ['entryName','entryUser','entryPw','entryNotes'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

function deleteEntry(id) {
  if (!confirm('Weet je zeker dat je dit item wilt verwijderen?')) return;
  vaultEntries = vaultEntries.filter(e => e.id !== id);
  saveVaultToStorage();
  renderVaultEntries();
  updateDashboard();
  showToast('Item verwijderd', 'info');
}

function copyPassword(id) {
  const entry = vaultEntries.find(e => e.id === id);
  if (!entry) return;
  const decrypted = simpleEncrypt(entry.pw, currentMasterKey); // XOR is symmetric
  navigator.clipboard.writeText(decrypted).then(() => showToast('Wachtwoord gekopieerd!', 'success'));
}

function togglePwVisible(id) {
  const dots  = document.getElementById(`pwdots-${id}`);
  const plain = document.getElementById(`pwplain-${id}`);
  const btn   = dots?.closest('.pw-reveal-row')?.querySelector('.pw-toggle-btn');
  if (!dots || !plain) return;
  const showing = !plain.classList.contains('hidden');
  dots.classList.toggle('hidden', !showing);
  plain.classList.toggle('hidden', showing);
  if (btn) btn.textContent = showing ? '👁' : '🙈';
}

function renderVaultEntries(filter = '') {
  const list = document.getElementById('vault-entries');
  const filtered = filter
    ? vaultEntries.filter(e => e.name.toLowerCase().includes(filter) || e.user.toLowerCase().includes(filter))
    : vaultEntries;

  if (!filtered.length) {
    list.innerHTML = `<div style="text-align:center;padding:3rem;color:var(--text-dim)">
      <div style="font-size:2rem;margin-bottom:0.5rem">▣</div>
      <p>Kluis is leeg. Voeg je eerste wachtwoord toe!</p>
    </div>`;
    return;
  }

  list.innerHTML = filtered.map(entry => {
    const decrypted = simpleEncrypt(entry.pw, currentMasterKey);
    return `
    <div class="entry-item">
      <div class="entry-favicon">${entry.name[0].toUpperCase()}</div>
      <div class="entry-info">
        <h4>${escHtml(entry.name)}</h4>
        <p style="margin-bottom:0.3rem">${escHtml(entry.user || '—')} · ${entry.created}</p>
        <div class="pw-reveal-row">
          <span class="pw-dots" id="pwdots-${entry.id}">••••••••••••</span>
          <span class="pw-plain hidden" id="pwplain-${entry.id}">${escHtml(decrypted)}</span>
          <button class="pw-toggle-btn" onclick="togglePwVisible(${entry.id})" title="Toon/verberg">👁</button>
        </div>
      </div>
      <div class="entry-actions">
        <button class="entry-btn" onclick="copyPassword(${entry.id})">📋 Kopieer</button>
        <button class="entry-btn delete" onclick="deleteEntry(${entry.id})">✕</button>
      </div>
    </div>
  `}).join('');
}

function searchVault() {
  const q = document.getElementById('vaultSearch').value.toLowerCase();
  renderVaultEntries(q);
}

function saveVaultToStorage() {
  localStorage.setItem(KEYS.vault, JSON.stringify(vaultEntries));
}
function loadVaultFromStorage() {
  const data = localStorage.getItem(KEYS.vault);
  vaultEntries = data ? JSON.parse(data) : [];
}

// Simple XOR encrypt/decrypt
function simpleEncrypt(text, key) {
  if (!key) return text;
  return text.split('').map((c, i) =>
    String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))
  ).join('');
}

// ─── Accounts ─────────────────────────────────────────────────────────────────
function loadAccounts() {
  const data = localStorage.getItem(KEYS.accounts);
  accountsList = data ? JSON.parse(data) : [];
  renderAccounts();
}
function showAddAccount()  { document.getElementById('add-account-form').classList.remove('hidden'); }
function hideAddAccount()  { document.getElementById('add-account-form').classList.add('hidden');    }

function saveAccount() {
  const name    = document.getElementById('accName').value.trim();
  const email   = document.getElementById('accEmail').value.trim();
  const devices = parseInt(document.getElementById('accDevices').value) || 1;
  const twofa   = document.getElementById('acc2fa').value;
  if (!name) { showToast('Vul een naam in', 'error'); return; }

  accountsList.push({ id: Date.now(), name, email, devices, twofa, added: new Date().toLocaleDateString('nl-NL') });
  localStorage.setItem(KEYS.accounts, JSON.stringify(accountsList));
  renderAccounts();
  hideAddAccount();
  updateDashboard();
  calculateScore();
  showToast(`${name} account toegevoegd`, 'success');

  ['accName','accEmail','accDevices'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('acc2fa').value = 'none';
}

function deleteAccount(id) {
  accountsList = accountsList.filter(a => a.id !== id);
  localStorage.setItem(KEYS.accounts, JSON.stringify(accountsList));
  renderAccounts();
  updateDashboard();
  showToast('Account verwijderd', 'info');
}

const TFA_LABELS = { none: 'Geen 2FA', sms: 'SMS 2FA', app: 'Authenticator', key: 'Hardware Key' };
const TFA_CLASS  = { none: 'badge-none', sms: 'badge-sms', app: 'badge-app', key: 'badge-key' };

function renderAccounts() {
  const list = document.getElementById('accounts-list');
  if (!list) return;
  if (!accountsList.length) {
    list.innerHTML = `<div class="card-large" style="text-align:center;padding:3rem;color:var(--text-dim)">
      <div style="font-size:2rem;margin-bottom:0.5rem">◎</div>
      <p>Nog geen accounts geregistreerd. Voeg je eerste toe!</p>
    </div>`;
    return;
  }
  list.innerHTML = accountsList.map(acc => `
    <div class="entry-item">
      <div class="entry-favicon">${acc.name[0].toUpperCase()}</div>
      <div class="entry-info">
        <h4>${escHtml(acc.name)} <span class="badge-2fa ${TFA_CLASS[acc.twofa]}">${TFA_LABELS[acc.twofa]}</span></h4>
        <p>${escHtml(acc.email || '—')} · ${acc.devices} apparaat/apparaten · ${acc.added}</p>
      </div>
      <div class="entry-actions">
        <button class="entry-btn delete" onclick="deleteAccount(${acc.id})">✕</button>
      </div>
    </div>
  `).join('');
}

// ─── Tips ─────────────────────────────────────────────────────────────────────
const TIPS_DATA = [
  { icon:'🔐', title:'Tweefactorauthenticatie (2FA)', level:'basic',
    text:'Zet 2FA aan op al je accounts. Dit betekent dat je naast je wachtwoord ook een code nodig hebt. Gebruik bij voorkeur een authenticator-app (Google Authenticator, Authy) in plaats van SMS.' },
  { icon:'🔑', title:'Sterke Unieke Wachtwoorden', level:'basic',
    text:'Gebruik voor elke site een ander wachtwoord van minstens 16 tekens. Een wachtwoordmanager helpt je dit bij te houden zonder dat je alles hoeft te onthouden.' },
  { icon:'📧', title:'Phishing Herkennen', level:'basic',
    text:'Klik nooit zomaar op links in e-mails. Controleer altijd het e-mailadres van de afzender, niet alleen de naam. Grote bedrijven vragen nooit om je wachtwoord via e-mail.' },
  { icon:'🛡️', title:'Software Updates', level:'basic',
    text:'Installeer updates direct — ze bevatten kritieke beveiligingspatches. Zet automatische updates aan op je telefoon, laptop en router.' },
  { icon:'🌐', title:'HTTPS Altijd', level:'basic',
    text:'Controleer altijd of een website HTTPS gebruikt (slotje in de adresbalk). Voer nooit persoonlijke gegevens in op HTTP-sites.' },
  { icon:'📱', title:'App Machtigingen', level:'medium',
    text:'Controleer welke machtigingen apps op je telefoon hebben. Een zaklamp-app heeft geen toegang nodig tot je contacten of locatie. Verwijder machtigingen die niet nodig zijn.' },
  { icon:'🔒', title:'Schermvergrendeling', level:'basic',
    text:'Gebruik altijd een schermvergrendeling op je telefoon — bij voorkeur een sterke PIN of wachtwoord, niet je geboortedatum. Zet automatisch vergrendelen in na 30 seconden.' },
  { icon:'📦', title:'Backup Strategie (3-2-1)', level:'medium',
    text:'Maak 3 kopieën van belangrijke data, op 2 verschillende media, waarvan 1 offsite (bijv. cloudopslag). Test regelmatig of je backups ook echt werken.' },
  { icon:'🕵️', title:'Privacy Browser Instellingen', level:'medium',
    text:'Gebruik een privacy-gerichte browser zoals Firefox of Brave. Installeer uBlock Origin als adblocker. Gebruik DuckDuckGo als zoekmachine om tracking te vermijden.' },
  { icon:'📶', title:'Openbare Wifi Gevaren', level:'medium',
    text:'Openbare wifi is onveilig. Gebruik altijd een VPN op openbare netwerken. Schakel automatisch verbinden met open netwerken uit in je instellingen.' },
  { icon:'🔍', title:'Digitale Voetafdruk Controleren', level:'medium',
    text:'Zoek regelmatig je eigen naam op Google. Gebruik tools als Google Alerts om te monitoren wanneer je naam online verschijnt. Controleer je privacy-instellingen op sociale media.' },
  { icon:'🧅', title:'Tor & Anonimiteit', level:'advanced',
    text:'Voor maximale anonimiteit kun je de Tor Browser gebruiken. Dit stuurt je verkeer via meerdere servers wereldwijd. Gebruik dit alleen voor legitieme privacy-doeleinden.' },
];

function renderTips() {
  const grid = document.getElementById('tipsGrid');
  if (!grid) return;
  const levelLabel = { basic: 'Basis', medium: 'Gemiddeld', advanced: 'Gevorderd' };
  grid.innerHTML = TIPS_DATA.map(t => `
    <div class="tip-card">
      <div class="tip-card-icon">${t.icon}</div>
      <h3>${t.title}</h3>
      <p>${t.text}</p>
      <span class="tip-level level-${t.level}">${levelLabel[t.level]}</span>
    </div>
  `).join('');
}

// ─── VPN ──────────────────────────────────────────────────────────────────────
const VPN_DATA = [
  { name:'Mullvad', rating:'★★★★★',
    desc:'Geen account nodig, betaalt anoniem. Privacy-gericht, geen logs. Open source. Ideaal voor maximale privacy.',
    tags:['Geen logs','Open Source','WireGuard','Linux/Mac/Win/iOS/Android'] },
  { name:'ProtonVPN', rating:'★★★★★',
    desc:'Van de makers van ProtonMail. Zwitserland-gebaseerd, strenge privacywetgeving. Gratis tier beschikbaar.',
    tags:['Geen logs','Open Source','Gratis tier','iOS/Android'] },
  { name:'NordVPN', rating:'★★★★☆',
    desc:'Grote aanbieder met veel servers wereldwijd. Snel en betrouwbaar, maar commercieel gericht.',
    tags:['Geen logs','Veel servers','Snel','Alle platforms'] },
  { name:'Tailscale', rating:'★★★★☆',
    desc:'Moderne VPN op basis van WireGuard. Ideaal om je eigen apparaten veilig met elkaar te verbinden.',
    tags:['WireGuard','Self-hosted optie','Gratis tier','Alle platforms'] },
];

function renderVPN() {
  const grid = document.getElementById('vpnGrid');
  if (!grid) return;
  grid.innerHTML = VPN_DATA.map(v => `
    <div class="vpn-card">
      <h3>${v.name}</h3>
      <div class="vpn-rating">${v.rating}</div>
      <p>${v.desc}</p>
      <div class="vpn-tags">${v.tags.map(t => `<span class="vpn-tag">${t}</span>`).join('')}</div>
    </div>
  `).join('');
}

// ─── Privacy Checklist ────────────────────────────────────────────────────────
const PRIVACY_ITEMS = [
  '2FA ingesteld op e-mailaccount',
  '2FA ingesteld op sociale media',
  'Wachtwoordmanager in gebruik',
  'Automatische updates ingeschakeld',
  'Adblocker geïnstalleerd in browser',
  'VPN geïnstalleerd voor openbare wifi',
  'Schermvergrendeling ingesteld op telefoon',
  'Regelmatige backups gemaakt',
  'Privacy-instellingen sociale media gecheckt',
  'Ongebruikte apps verwijderd',
  'Camera/microfoon afdekken op laptop',
  'DNS-over-HTTPS ingesteld in browser',
];

function renderPrivacyChecklist() {
  const list = document.getElementById('privacyChecklist');
  if (!list) return;
  const saved = JSON.parse(localStorage.getItem('cybershield_privacy') || '{}');

  list.innerHTML = PRIVACY_ITEMS.map((item, i) => {
    const checked = saved[i] || false;
    return `
      <label class="privacy-item ${checked ? 'checked' : ''}" id="priv-item-${i}">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePrivacy(${i}, this)" />
        ${item}
      </label>
    `;
  }).join('');
}

function togglePrivacy(index, el) {
  const saved = JSON.parse(localStorage.getItem('cybershield_privacy') || '{}');
  saved[index] = el.checked;
  localStorage.setItem('cybershield_privacy', JSON.stringify(saved));
  const item = document.getElementById(`priv-item-${index}`);
  if (item) item.className = `privacy-item ${el.checked ? 'checked' : ''}`;
  calculateScore();
}

// ─── Security Score ───────────────────────────────────────────────────────────
function calculateScore() {
  let score = 0;
  const max = 100;

  // Vault has entries (20 pts)
  loadVaultFromStorage();
  if (vaultEntries.length > 0) score += 20;

  // Accounts met 2FA (20 pts)
  const withTFA = accountsList.filter(a => a.twofa !== 'none').length;
  const total   = accountsList.length;
  if (total > 0) score += Math.round((withTFA / total) * 20);

  // Ad blocker (10 pts)
  if (window._adBlockDetected) score += 10;

  // Privacy checklist (30 pts)
  const saved = JSON.parse(localStorage.getItem('cybershield_privacy') || '{}');
  const checkedCount = Object.values(saved).filter(Boolean).length;
  score += Math.round((checkedCount / PRIVACY_ITEMS.length) * 30);

  // No leaks found or not checked yet (20 pts)
  if (window._leakFound === false) score += 20;
  else if (window._leakFound === undefined) score += 10; // not checked yet

  score = Math.min(max, score);

  // Update ring
  const ring   = document.getElementById('scoreRing');
  const number = document.getElementById('scoreNumber');
  const circumference = 339.3;
  if (ring) ring.style.strokeDashoffset = circumference - (score / 100) * circumference;
  if (number) number.textContent = score;

  // Color
  let color;
  if (score < 40)       color = '#ff3366';
  else if (score < 70)  color = '#ffcc00';
  else                  color = '#00ff88';
  if (ring)   ring.style.stroke = color;
  if (number) number.style.color = color;

  // Title
  const titles = [
    [0,  'Kritiek — Direct actie vereist!'],
    [40, 'Matig — Verbeteringen nodig'],
    [70, 'Goed — Blijf verbeteren'],
    [90, 'Uitstekend — Goed bezig!'],
  ];
  const [, title] = [...titles].reverse().find(([min]) => score >= min);
  const titleEl = document.getElementById('scoreTitle');
  const descEl  = document.getElementById('scoreDesc');
  if (titleEl) titleEl.textContent = title;
  if (descEl) {
    if (score < 40)
      descEl.textContent = 'Je beveiliging heeft dringend aandacht nodig. Voeg wachtwoorden toe, stel 2FA in en doorloop de privacy checklist.';
    else if (score < 70)
      descEl.textContent = 'Er is ruimte voor verbetering. Stel 2FA in op meer accounts en gebruik een wachtwoordmanager.';
    else if (score < 90)
      descEl.textContent = 'Je bent goed bezig! Doorloop de privacy checklist voor extra punten.';
    else
      descEl.textContent = 'Excellent! Je neemt cybersecurity serieus. Blijf regelmatig controleren op nieuwe lekken.';
  }

  // Mini score bar
  const miniBar = document.getElementById('scoreBarMini');
  const miniNum = document.getElementById('scoreNumMini');
  if (miniBar) miniBar.style.width = `${score}%`;
  if (miniNum) miniNum.textContent = score;

  return score;
}

// ─── Dashboard Updates ────────────────────────────────────────────────────────
function updateDashboard() {
  const pwCount = vaultEntries.length;
  const accCount = accountsList.length;
  const pwEl  = document.getElementById('pwStatus');
  const accEl = document.getElementById('accStatus');
  if (pwEl)  pwEl.textContent  = `${pwCount} opgeslagen`;
  if (accEl) accEl.textContent = `${accCount} geregistreerd`;
}

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'info') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast toast-${type}`;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── Account Finder ───────────────────────────────────────────────────────────
const FINDER_SITES = {
  email: [
    { name:'Have I Been Pwned',   icon:'🏆', cat:'Lek check',    url: q => `https://haveibeenpwned.com/account/${encodeURIComponent(q)}`,          desc:'Check of je e-mail in datalekken voorkomt' },
    { name:'Google Account',      icon:'🔵', cat:'E-mail/Cloud', url: q => `https://myaccount.google.com/`,                                          desc:'Beheer je Google-account' },
    { name:'Microsoft Account',   icon:'🟦', cat:'E-mail/Cloud', url: q => `https://account.microsoft.com/`,                                         desc:'Beheer je Microsoft-account' },
    { name:'Firefox Monitor',     icon:'🦊', cat:'Lek check',    url: q => `https://monitor.mozilla.org/`,                                            desc:'Gratis lek-monitoring' },
    { name:'Gravatar',            icon:'🖼️', cat:'Profiel',      url: q => `https://en.gravatar.com/${encodeURIComponent(q.split('@')[0])}`,           desc:'Profiel gekoppeld aan e-mail' },
    { name:'Disqus',              icon:'💬', cat:'Forum',        url: q => `https://disqus.com/by/${encodeURIComponent(q.split('@')[0])}/`,             desc:'Reactie-platform' },
    { name:'Breachdirectory',     icon:'🛡️', cat:'Lek check',    url: q => `https://breachdirectory.org/?query=${encodeURIComponent(q)}`,             desc:'Lek database met wachtwoorden' },
    { name:'Dehashed',            icon:'🔎', cat:'Lek check',    url: q => `https://www.dehashed.com/search?query=${encodeURIComponent(q)}`,           desc:'Uitgebreide lek-zoekopdracht' },
  ],
  username: [
    { name:'Sherlock (GitHub)',    icon:'🕵️', cat:'Tool',         url: q => `https://github.com/sherlock-project/sherlock`,                            desc:'Open-source tool die 300+ sites checkt' },
    { name:'WhatsMyName',         icon:'🌐', cat:'Tool',         url: q => `https://whatsmyname.app/?q=${encodeURIComponent(q)}`,                      desc:'Zoek gebruikersnaam op 600+ sites' },
    { name:'Namechk',             icon:'✅', cat:'Tool',         url: q => `https://namechk.com/${encodeURIComponent(q)}`,                             desc:'Beschikbaarheid op 100+ platforms' },
    { name:'GitHub',              icon:'🐙', cat:'Tech',         url: q => `https://github.com/${encodeURIComponent(q)}`,                               desc:'Code platform' },
    { name:'Reddit',              icon:'🟠', cat:'Forum',        url: q => `https://www.reddit.com/user/${encodeURIComponent(q)}`,                      desc:'Forum platform' },
    { name:'Twitter/X',           icon:'🐦', cat:'Sociaal',      url: q => `https://twitter.com/${encodeURIComponent(q)}`,                              desc:'Social media' },
    { name:'Instagram',           icon:'📸', cat:'Sociaal',      url: q => `https://www.instagram.com/${encodeURIComponent(q)}/`,                       desc:'Foto platform' },
    { name:'TikTok',              icon:'🎵', cat:'Sociaal',      url: q => `https://www.tiktok.com/@${encodeURIComponent(q)}`,                          desc:'Video platform' },
    { name:'YouTube',             icon:'▶️', cat:'Sociaal',      url: q => `https://www.youtube.com/@${encodeURIComponent(q)}`,                         desc:'Video platform' },
    { name:'LinkedIn',            icon:'💼', cat:'Professioneel',url: q => `https://www.linkedin.com/in/${encodeURIComponent(q)}`,                      desc:'Zakelijk netwerk' },
    { name:'Pinterest',           icon:'📌', cat:'Sociaal',      url: q => `https://www.pinterest.com/${encodeURIComponent(q)}/`,                        desc:'Inspiratie platform' },
    { name:'Twitch',              icon:'🟣', cat:'Gaming',       url: q => `https://www.twitch.tv/${encodeURIComponent(q)}`,                             desc:'Streaming platform' },
    { name:'Steam',               icon:'🎮', cat:'Gaming',       url: q => `https://steamcommunity.com/id/${encodeURIComponent(q)}`,                    desc:'Game platform' },
    { name:'Spotify',             icon:'🎵', cat:'Muziek',       url: q => `https://open.spotify.com/user/${encodeURIComponent(q)}`,                    desc:'Muziek streaming' },
    { name:'Snapchat',            icon:'👻', cat:'Sociaal',      url: q => `https://www.snapchat.com/add/${encodeURIComponent(q)}`,                      desc:'Berichten app' },
    { name:'Flickr',              icon:'📷', cat:'Foto',         url: q => `https://www.flickr.com/people/${encodeURIComponent(q)}/`,                    desc:'Foto platform' },
    { name:'Patreon',             icon:'🎨', cat:'Creator',      url: q => `https://www.patreon.com/${encodeURIComponent(q)}`,                           desc:'Creator platform' },
    { name:'DeviantArt',          icon:'🖌️', cat:'Kunst',        url: q => `https://www.deviantart.com/${encodeURIComponent(q)}`,                        desc:'Kunst community' },
    { name:'Roblox',              icon:'🧱', cat:'Gaming',       url: q => `https://www.roblox.com/user.aspx?username=${encodeURIComponent(q)}`,         desc:'Game platform' },
    { name:'Duolingo',            icon:'🦜', cat:'Educatie',     url: q => `https://www.duolingo.com/profile/${encodeURIComponent(q)}`,                  desc:'Taal app' },
  ],
};

function runAccountFinder() {
  const query = document.getElementById('finderQuery').value.trim();
  if (!query) { showToast('Voer een e-mailadres of gebruikersnaam in', 'error'); return; }
  const type = document.querySelector('input[name="finderType"]:checked')?.value || 'username';
  const sites = FINDER_SITES[type];

  // Groepeer per categorie
  const cats = {};
  sites.forEach(s => {
    if (!cats[s.cat]) cats[s.cat] = [];
    cats[s.cat].push(s);
  });

  const resultEl = document.getElementById('finderResults');
  resultEl.classList.remove('hidden');

  const typeLabel = type === 'email' ? `e-mailadres <strong>${escHtml(query)}</strong>` : `gebruikersnaam <strong>${escHtml(query)}</strong>`;

  resultEl.innerHTML = `
    <div class="card-large" style="margin-bottom:1.25rem">
      <p style="margin-bottom:1rem">Klik op een platform om te controleren of het ${typeLabel} daar bestaat:</p>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1.25rem">
        <button class="btn-primary" onclick="openAllFinder('${escHtml(query)}', '${type}')">🚀 Open Alles Tegelijk</button>
        <button class="btn-secondary" onclick="document.getElementById('finderResults').classList.add('hidden')">✕ Sluit</button>
      </div>
    </div>

    ${Object.entries(cats).map(([cat, items]) => `
      <div style="margin-bottom:1.25rem">
        <h3 style="font-family:var(--font-head);font-size:0.85rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-dim);margin-bottom:0.6rem">${cat}</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:0.6rem">
          ${items.map(site => `
            <a href="${escHtml(site.url(query))}" target="_blank" rel="noopener"
               style="display:flex;align-items:center;gap:0.75rem;padding:0.75rem 1rem;
                      background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);
                      border-radius:10px;text-decoration:none;color:var(--text);
                      transition:all 0.2s;cursor:pointer"
               onmouseover="this.style.background='rgba(0,200,255,0.08)';this.style.borderColor='rgba(0,200,255,0.3)'"
               onmouseout="this.style.background='rgba(255,255,255,0.03)';this.style.borderColor='rgba(255,255,255,0.07)'">
              <span style="font-size:1.3rem;flex-shrink:0">${site.icon}</span>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:0.9rem">${site.name}</div>
                <div style="font-size:0.75rem;opacity:0.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${site.desc}</div>
              </div>
              <span style="margin-left:auto;opacity:0.35;flex-shrink:0">→</span>
            </a>
          `).join('')}
        </div>
      </div>
    `).join('')}

    <div class="card-large" style="background:rgba(255,204,0,0.06);border-color:rgba(255,204,0,0.2)">
      <p style="font-size:0.85rem;color:var(--yellow)">
        ⚠️ <strong>Privacy tip:</strong> Accounts op sites die je niet meer gebruikt kun je het best verwijderen.
        Minder accounts = minder risico bij toekomstige datalekken.
      </p>
    </div>`;
}

function openAllFinder(query, type) {
  const sites = FINDER_SITES[type];
  let opened = 0;
  sites.forEach((site, i) => {
    setTimeout(() => {
      window.open(site.url(query), '_blank', 'noopener');
    }, i * 300); // gespreid openen om popup-blocker te omzeilen
    opened++;
  });
  showToast(`${opened} tabbladen worden geopend...`, 'info');
}
