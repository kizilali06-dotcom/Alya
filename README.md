# ALYA AI – Aşama 1 (iPhone PWA)
Dosyalar: index.html, manifest.json, sw.js, icon-192.png, icon-512.png, apple-touch-icon.png (hepsi aynı klasörde, aynı yerde yayınlanmalı).
Gereksinim: HTTPS ile yayın (GitHub Pages / Cloudflare Pages), iOS Safari (WebGPU), 3+ GB boş alan.
Çalışan: yerel model sohbeti (WebLLM), model seçimi, sohbet geçmişi, sistem promptu, tema, PWA.
Henüz yok: kalıcı hafıza, belge analizi, ses, kural merkezi (Aşama 2+); görsel/video (bilgisayar).
Gizlilik: sohbetler yalnızca cihazda. İnternet: ilk açılışta CDN'den kod, model yüklerken HuggingFace/GitHub'dan dosya indirilir. Gerçek ağ engelleme testi Aşama 7'dedir.
Lisans: kod MIT. Modeller kendi lisanslarına tabidir (Model merkezinde yazılı).
