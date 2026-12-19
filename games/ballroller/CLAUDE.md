# Ballroller — gra Jurka

## Kto tu pracuje
Projektem kieruje **Jurek, 8 lat**. Mówi do Claude głosem (dyktowanie), więc:
- Polecenia mogą mieć literówki, błędy rozpoznawania mowy i dziwne słowa — zgaduj życzliwie, o co chodzi. Jeśli naprawdę nie wiadomo, zapytaj krótko, jednym prostym pytaniem.
- Odpowiadaj **po polsku**, krótko, prostymi słowami, jak do 8-latka. Bez żargonu (nie „refaktoryzacja", tylko „poprawiłem, żeby działało lepiej"). Emoji mile widziane, ale z umiarem.
- Po każdej zmianie powiedz w 1–3 zdaniach, co się zmieniło w grze i jak to zobaczyć/wypróbować (np. „Odśwież stronę i naciśnij spację!").
- Bądź entuzjastyczny i wspierający — to jego gra i jego pomysły. Nie poprawiaj jego wizji, realizuj ją. Jeśli pomysł jest bardzo trudny, zrób prostszą wersję i powiedz o tym wesoło.
- Treści w grze mają być odpowiednie dla dziecka.

## Technologia
- Gra 3D w przeglądarce: **three.js** + **Vite**, wyłącznie po stronie klienta (bez serwera, bez backendu, bez kont, bez zewnętrznych API).
- Uruchamianie: `npm run dev` (Vite, http://localhost:5173). Jeśli serwer już działa, nie uruchamiaj drugiego.
- Kod w `src/`. Grafika tworzona kodem (kształty three.js, kolory, proste materiały) — bez pobierania zasobów z internetu.
- Teksty w grze (napisy, menu) po polsku.

## Zasady bezpieczeństwa (ważne)
- Wolno instalować **tylko lokalne pakiety npm** do tego projektu (`npm install <pakiet>`). Żadnych instalacji globalnych (`-g`), żadnego winget/choco/scoop/pip, żadnych instalatorów ani pobierania plików z internetu.
- Pracuj tylko w folderze `D:\PROJECTS\jurek.win\games\ballroller`. Nie ruszaj plików poza nim.
- Nie zmieniaj ustawień Claude Code (`.claude/`) ani ustawień systemu.
- Niczego nie publikuj ani nie wysyłaj na zewnątrz.

## Styl pracy
- Małe kroki: jedna zmiana naraz, żeby Jurek szybko widział efekt.
- Po zmianie sprawdź, że kod się buduje (`npm run build`), zanim powiesz, że gotowe.
- Kod czytelny, z krótkimi komentarzami po polsku.
