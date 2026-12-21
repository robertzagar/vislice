# Vislice — Voditelj igre (PWA)

Pomočnik za voditelja tradicionalne igre **Vislice** na papirju. Namenjen hitremu vodenju igre v družbi, z oštevilčenimi mesti črk, sledenjem uganjenim črkam slovenske abecede in možnostjo izbire naključne ali poljubne skrivne besede.

### ✨ Funkcije
* **Naključna beseda ali vnos po meri:** Izbira med več kot **12.000 slovenskimi samostalniki** (razvrščenimi po pogostosti: *Lahke*, *Srednje*, *Vse besede*) ali vnos lastne besede/fraze.
* **Oštevilčena mesta črk:** Ob vsakem zadetku se prikaže obvestilo z natančnimi zaporednimi mesti črk (`Črka 'A' na mestih: 2, 5`), kar olajša zapisovanje na papir.
* **Zaščita pred radovednimi pogledi:** Gumb **Pokaži / Skrij rešitev** omogoča voditelju hiter vpogled v celotno besedo.
* **100 % brez povezave (PWA):** Namestljiva aplikacija za Android/namizje s predpomnjenjem preko Service Workerja.

### 🚀 Odpri in namesti
1. Odpri **[https://robertzagar.github.io/vislice/](https://robertzagar.github.io/vislice/)** v brskalniku Chrome na telefonu.
2. Tapni **Namesti** (ali meni Chrome → **Namesti aplikacijo**).

---

### 📚 Vir slovarja (Sloleks 3.1)
Besedišče je pridobljeno iz morfološkega leksikona **Sloleks 3.1** (repizitorij **CLARIN.SI**, licenca **CC BY-SA 4.0**).

---

### 🤖 Built with a 100% Local Multi-Agent AI Pipeline
Scaffolded and verified using a self-hosted local AI pipeline on Debian Linux (`n8n` + `Ollama` with `qwen3:14b`, `devstral-small-2:24b`, and `qwen2.5-coder:14b`).
