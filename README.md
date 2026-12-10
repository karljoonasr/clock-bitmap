# Bitmap-meri: kolm kellaekraani

`index.html` joonistab kõik kolm ekraani. Aadressi lõpp valib, mis ekraan näha on:

| Ekraan | Mis näitab | Aadressi lõpp |
|---|---|---|
| 1 | sekundid, meri | `#ekraan` |
| 2 | minutid, kivi ja lainering | `#ekraan2` |
| 3 | tunnid, kukkuv tilk | `#ekraan3` |

Ilma lõputa avaneb leht kõigi kolme ekraani ja nuppudega.

## Failid

```
index.html          lehe ülesehitus (nupud, kolm lõuendit)
css/style.css       välimus
js/seaded.js        seaded, nende salvestamine, simuleeritud kell
js/abi.js           ühised abifunktsioonid: dither, värvid, ruudu kuju, ruudustik
js/varvid.js        värvimine: foolium ja Trip-režiim
js/ekraan1.js       ekraan 1 · sekundid (meri)
js/ekraan2.js       ekraan 2 · minutid (kivi ja lainering)
js/ekraan3.js       ekraan 3 · tunnid (kukkuv tilk)
js/tsukkel.js       animatsioonitsükkel, joonistab igal kaadril
js/nupud.js         juhtpaneeli nupud
js/versioonid.js    salvestatud versioonide menüü
js/main.js          käivitus
```

Skriptid on tavalised `<script>` failid (mitte moodulid), et leht töötaks ka `file://` kaudu.
Nende järjekord `index.html`-is on oluline.

## VS Code'is proovimine

1. Paigalda laiendus **Live Server** (VS Code pakub seda ise, kui kausta avad).
2. Paremklõps `index.html` → **Open with Live Server**.
3. Brauseris lisa aadressi lõppu `#ekraan2` vms, et näha ühte ekraani täisekraanil.

## Raspberry Pi peal

Kopeeri `index.html` koos kaustadega `css/` ja `js/` SD-kaardi `bootfs` kettale kausta `kell/` ja pane Pi autostart-faili
(`~/.config/labwc/autostart`) üks rida, lõpp vastavalt ekraanile:

```
chromium-browser --kiosk --noerrdialogs --disable-infobars "file:///boot/firmware/kell/index.html#ekraan" &
```

DISPLAY=:0 chromium --kiosk https://karljoonasr.github.io/clock-bitmap/ekraan1/