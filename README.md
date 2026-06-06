# CyberShield — Persoonlijke Cybersecurity App

Een volledige cybersecurity Progressive Web App (PWA) die je op je iPhone kunt installeren.

## Functies

| Functie | Beschrijving |
|---|---|
| 🔐 Security Score | Berekent jouw beveiligingsscore op basis van je instellingen |
| 📧 Data Lek Check | Controleert of je e-mail gelekt is via Have I Been Pwned |
| 🔑 Wachtwoord Lek Check | Controleert wachtwoorden via k-anonymity (wachtwoord verlaat nooit je apparaat!) |
| 💪 Wachtwoord Analyse | Analyseert de sterkte + kraaktijd van wachtwoorden |
| ⚙️ Wachtwoord Generator | Genereert veilige, willekeurige wachtwoorden |
| 🗄️ Wachtwoordkluis | Versleutelde lokale opslag van al je wachtwoorden |
| 📱 Account Beheer | Bijhouden van accounts, apparaten per account en 2FA-status |
| 💡 Cyber Tips | 12 essentiële cybersecurity tips |
| 🌐 VPN Aanbevelingen | Overzicht van beste VPN-providers |
| ✅ Privacy Checklist | Interactieve checklist voor je digitale veiligheid |
| 🚫 Ad Blocker Detectie | Detecteert of je een adblocker gebruikt |

## Installatie

### Lokaal uitvoeren
1. Open de map in je bestandsverkenner
2. Dubbelklik op `index.html` — de app opent in je browser
3. Of gebruik een lokale server voor alle functies:

```bash
# Python (makkelijkst)
cd cybershield
python3 -m http.server 8080
# Open: http://localhost:8080
```

### Op je iPhone installeren (PWA)
1. Upload de bestanden naar een webserver of gebruik **GitHub Pages** (gratis)
2. Open de URL in **Safari** op je iPhone
3. Tik op het **Deel-icoon** (vierkant met pijl omhoog)
4. Kies **"Zet op beginscherm"**
5. CyberShield verschijnt als een app op je telefoon! ✅

### Gratis hosten via GitHub Pages
1. Maak een account op [github.com](https://github.com)
2. Maak een nieuwe repository aan genaamd `cybershield`
3. Upload alle bestanden
4. Ga naar Settings → Pages → Branch: main → Save
5. Je app is beschikbaar op: `https://jouwnaam.github.io/cybershield`

## Bestandsstructuur

```
cybershield/
├── index.html          ← Hoofdpagina
├── manifest.json       ← PWA configuratie
├── sw.js               ← Service Worker (offline werking)
├── css/
│   └── style.css       ← Alle stijlen
├── js/
│   └── app.js          ← Alle logica
└── icons/              ← App iconen (zelf toevoegen)
    ├── icon-192.png
    └── icon-512.png
```

## Beveiliging & Privacy

- **Alle data blijft lokaal** op je apparaat (localStorage)
- Wachtwoorden worden gecodeerd opgeslagen
- Bij de wachtwoord-lek-check wordt het wachtwoord **nooit** verstuurd — alleen de eerste 5 tekens van de SHA-1 hash (k-anonymity principe)
- Geen analytics, geen tracking, geen externe servers (behalve de HIBP API)

## Iconen aanmaken

Maak twee PNG-afbeeldingen en sla op in de `icons/` map:
- `icon-192.png` (192×192 pixels)
- `icon-512.png` (512×512 pixels)

Gebruik [favicon.io](https://favicon.io) of [realfavicongenerator.net](https://realfavicongenerator.net) om gratis iconen te genereren.

## Aanpassen

De app is gebouwd met gewone HTML, CSS en JavaScript — perfect voor jouw niveau!

- **Kleuren aanpassen**: Edit de CSS variabelen bovenin `css/style.css`
- **Meer tips toevoegen**: Voeg items toe aan de `TIPS_DATA` array in `js/app.js`
- **Meer VPN's toevoegen**: Voeg items toe aan de `VPN_DATA` array in `js/app.js`
