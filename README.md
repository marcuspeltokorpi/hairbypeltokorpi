# hairbypeltokorpi

Hemsida för Hair by Peltokorpi med bokning via Bokadirekt.
Ren HTML/CSS/JS, ingen byggprocess. Fungerar direkt på GitHub Pages.

## Filer

| Fil | Innehåll |
| --- | --- |
| `index.html` | Själva sidan |
| `config.js` | Namn, adress, öppettider, länk till Bokadirekt och Instagram |
| `services.js` | Tjänster, priser och direktlänkar till bokning (hämtade från Bokadirekt) |
| `reviews.js` | Google-recensioner + utvalt citat |
| `reviews-bokadirekt.js` | Omdömen från Bokadirekt |
| `gallery.js` | Bilderna i bildspelet (filerna ligger i `images/`) |
| `styles.css`, `script.js` | Utseende och logik för sidan |
| `slideshow.css`, `slideshow.js` | Bildspelsmodulen |

> När du ändrat CSS eller JS: höj versionsnumret (`?v=8` → `?v=9`) i `index.html`,
> annars kan besökare se en gammal sparad version.

## Lägga upp på GitHub Pages

### 1. Skapa konto och repository
1. Skapa ett gratis konto på <https://github.com>.
2. Klicka **New repository** (plustecknet uppe till höger).
3. Namn: `hairbypeltokorpi`. Välj **Public** (krävs för gratis GitHub Pages).
4. Kryssa *inte* i "Add a README". Klicka **Create repository**.

### 2. Ladda upp filerna

**Enklast – via webbläsaren:**
1. På den nya repo-sidan, klicka länken **uploading an existing file**.
2. Markera *allt innehåll* i projektmappen (inte själva mappen) och dra in det i webbläsaren.
3. Klicka **Commit changes**.

**Eller med git** (i projektmappen):
```bash
git config --global user.name "Ditt namn"
git config --global user.email "din-epost@exempel.se"
git add .
git commit -m "Första versionen av hemsidan"
git remote add origin https://github.com/DITT-ANVÄNDARNAMN/hairbypeltokorpi.git
git push -u origin main
```

### 3. Slå på GitHub Pages
1. I repot: **Settings → Pages**.
2. Under *Build and deployment*: **Source: Deploy from a branch**, **Branch: `main`**, mapp **`/ (root)`**. Spara.
3. Efter någon minut finns sidan på
   `https://DITT-ANVÄNDARNAMN.github.io/hairbypeltokorpi/`

### 4. Uppdatera sidan senare
Projektmappen på datorn är kopplad till GitHub. Efter en ändring, kör i projektmappen:
```bash
git add .
git commit -m "Kort beskrivning av ändringen"
git push
```
Sidan uppdateras automatiskt inom 1–2 minuter. Ändrat CSS/JS? Höj `?v=`-numret i `index.html` först.

Har du ändrat något direkt på github.com? Hämta hem det först med `git pull`.

## Egen domän (senare)
1. Köp domänen (t.ex. `hairbypeltokorpi.se`) hos en registrar.
2. I GitHub: **Settings → Pages → Custom domain**, skriv in domänen och spara.
3. Hos registraren, lägg in DNS-poster:
   - Fyra **A**-poster för `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - En **CNAME**-post för `www` → `DITT-ANVÄNDARNAMN.github.io`
4. När GitHub har verifierat domänen: kryssa i **Enforce HTTPS**.
