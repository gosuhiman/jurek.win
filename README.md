# jurek.win

Katalog gier Jurka. Jedna witryna GitHub Pages, cztery niezależne repozytoria.
Gry trafiają do /blockwars/, /ballroller/ i /jumping-johny/. Nie trzeba zmieniać strony gosuhiman.github.io.

## Podgląd na komputerze

Użyj Node.js 24. Foldery jurek.win, blockwars, ballroller i jumping-johny powinny leżeć obok siebie.
W folderze jurek.win wykonaj:

```sh
npm ci --prefix ../ballroller
npm ci --prefix ../jumping-johny
node build.mjs
node preview.mjs
```

Otwórz http://127.0.0.1:4173/ i zatrzymaj serwer przez Ctrl+C.
Po zmianach powtórz budowanie i odśwież stronę. Skrypt tworzy katalog _site od nowa.
Do publikacji trafiają tylko jego pliki. Gry źródłowe pozostają bez zmian.

## Publikacja

Stronę https://jurek.win/ publikuje wyłącznie [Publikacja gier](https://github.com/gosuhiman/jurek.win/actions/workflows/pages.yml). GitHub Pages w repozytorium katalogu korzysta z GitHub Actions i wymusza HTTPS. W repozytoriach gier Pages pozostaje wyłączone.

Każda publikacja pobiera aktualne gałęzie main wszystkich gier. Podsumowanie zadania build zawiera odnośniki do konkretnych wersji. Jeśli testy Blockwars lub kompilacja Ballroller lub Jumping Johny zakończą się błędem, poprzednia wersja strony pozostanie dostępna.

Aby opublikować ponownie najnowsze wersje, wybierz Actions → Publikacja gier → Run workflow w katalogu albo uruchom:

```sh
gh workflow run pages.yml --repo gosuhiman/jurek.win --ref main
```

## Dodawanie gier

Aby dodać grę, dopisz wpis w games.json, dodaj okładkę site/art/<slug>.webp (2:1) i krok pobierania repozytorium do .games/<slug> w procesie publikacji. Dla gry statycznej podaj files, dla Vite ustaw vite na true i dodaj krok npm ci. Używaj względnych ścieżek do zasobów. Sprawdź położenie przycisku powrotu.

Fonty Fredoka i Nunito są dołączone z licencjami w site/fonts. Katalog nie wysyła statystyk. Blockwars zachowuje swój licznik Cloudflare na domenie produkcyjnej.
