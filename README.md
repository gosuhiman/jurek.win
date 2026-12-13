# jurek.win

Katalog gier Jurka. Jedna witryna GitHub Pages, trzy niezależne repozytoria.
Gry trafiają do /blockwars/ i /ballroller/. Nie trzeba zmieniać strony gosuhiman.github.io.

## Podgląd na komputerze

Użyj Node.js 24. Foldery jurek.win, blockwars i ballroller powinny leżeć obok siebie.
W folderze jurek.win wykonaj:

```sh
npm ci --prefix ../ballroller
node build.mjs
node preview.mjs
```

Otwórz http://127.0.0.1:4173/ i zatrzymaj serwer przez Ctrl+C.
Po zmianach powtórz budowanie i odśwież stronę. Skrypt tworzy katalog _site od nowa.
Do publikacji trafiają tylko jego pliki. Gry źródłowe pozostają bez zmian.

## Pierwsza publikacja

1. Utwórz puste repozytorium jurek.win i dodaj je jako origin. Włącz GitHub Pages ze źródłem GitHub Actions, gdy tylko będzie dostępne.
2. Jeśli któraś gra jest prywatna, dodaj w repozytorium katalogu sekret Actions GAMES_READ_TOKEN z prawem odczytu zawartości tylko potrzebnych repozytoriów. Upewnij się, że pliki gier mogą być publiczne.
3. Wyślij main. W razie potrzeby ponów zadanie „Publikacja gier”. Sprawdź obie gry pod adresem z zadania deploy, zanim przeniesiesz domenę.
4. Sprawdź weryfikację domeny na koncie GitHub i dotychczasowe rekordy DNS. Usuń domenę jurek.win z ustawień Pages gry Blockwars i od razu przypisz ją w Pages katalogu. Sprawdź HTTPS, stronę główną, obie gry i powrót do katalogu.
5. Po przełączeniu wyłącz stary proces publikacji Blockwars, zachowując testy gry. Zaktualizuj odnośnik w README gry.

## Aktualizacje

Publikacja pobiera bieżące gałęzie main obu gier. Po wysłaniu zmian tylko do gry wybierz w repozytorium katalogu Actions → Publikacja gier → Run workflow. Wysłanie zmian na main katalogu uruchamia publikację automatycznie.

Aby dodać grę, dopisz wpis w games.json, dodaj okładkę site/art/<slug>.webp (2:1) i krok pobierania repozytorium do .games/<slug> w procesie publikacji. Dla gry statycznej podaj files, dla Vite ustaw vite na true i dodaj krok npm ci. Używaj względnych ścieżek do zasobów. Sprawdź położenie przycisku powrotu.

Fonty Fredoka i Nunito są dołączone z licencjami w site/fonts. Katalog nie wysyła statystyk. Blockwars zachowuje swój licznik Cloudflare na domenie produkcyjnej.
