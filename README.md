# jurek.win

Katalog i gry mają wspólną historię Git. Katalog jest w `site/`, a każda gra ma własny folder w `games/`. Używaj najnowszej stabilnej wersji Node.js i npm. CI wybiera wersję Node.js na podstawie aliasu `node` w pliku `.nvmrc`. Polecenia wykonuj w głównym folderze projektu.

## Nowa gra

```sh
npm run new-game -- kosmiczny-kot
cd games/kosmiczny-kot
codex
```

Wybierz nazwę z małych liter bez polskich znaków, cyfr i myślników. Zacznij od litery. Polecenie tworzy grę w łapanie gwiazdki, instrukcje dla Codex i instaluje Vite, Three.js, TypeScript i Oxlint. W folderze gry uruchom `npm run dev`. Po pobraniu istniejącej gry z Git najpierw wykonaj `npm ci`.

Szablon zawiera działającą scenę 3D z liskiem, teksturami, zorzą polarną,
cząsteczkami i przejściami między ekranami. Wystarczy opisać fabułę i zasady.
Instrukcje w `AGENTS.md` zlecają Codexowi dobór oprawy i sprawdzenie jej
w przeglądarce. Przy zmianie gry dostosuj też testy zasad i sceny w `tests/`.

Nowa gra pozostaje poza katalogiem. Repozytorium jest publiczne, więc po wysłaniu zmian do GitHub kod będzie widoczny dla wszystkich.

## Sprawdzenie katalogu

Wspólne tekstury, shadery i cząsteczki są w `graphics/`. Przed pierwszym
sprawdzeniem typów uruchom `npm run setup` w katalogu głównym. Polecenie
instaluje również typy Three.js dla wspólnych modułów.

```sh
npm run setup
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

Otwórz http://127.0.0.1:4173/ i zatrzymaj serwer przez Ctrl+C. Po zmianach ponów budowanie i odśwież stronę. Polecenie setup instaluje narzędzia katalogu i zależności wszystkich gier z listy `games.json`.

## Publikacja

Po zgodzie rodzica dodaj wpis w `games.json` na wzór Ballroller oraz okładkę `site/art/<slug>.webp` w proporcji 2:1. Nazwa folderu gry to jej slug. Każda gra ma własny projekt Vite i kod TypeScript w `src/`. Polecenie `npm run build` sprawdza reguły Oxlint oraz typy i buduje wersję produkcyjną. Używaj względnych ścieżek. Sprawdź przycisk powrotu do katalogu.

[GitHub Actions](https://github.com/gosuhiman/jurek.win/actions/workflows/pages.yml) sprawdza pull requesty. Po wysłaniu zmian na main lub ręcznym uruchomieniu na main publikuje zawartość `_site/` pod https://jurek.win/. Gra trafia pod adres `/<slug>/`. Ustawienia domeny opisuje [dokumentacja](games/blockwars/docs/DEPLOYMENT.md).

Licencje fontów Fredoka i Nunito są w site/fonts. Blockwars korzysta z licznika Cloudflare na domenie produkcyjnej.
