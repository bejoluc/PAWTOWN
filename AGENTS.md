# PawTown

Błażej rozwija przeglądarkową grę o psim miasteczku dla dorosłych. Rozmawiaj po polsku, kod i komentarze pisz po angielsku. Najpierw przeczytaj [postęp](docs/PROGRESS.md), [decyzje](docs/DECISIONS.md) i [plan](docs/ROADMAP.md). Sprawdź bieżący stan plików. Zachowaj istniejące dane i zmiany właściciela.

## Granice pracy

- Błażej zatwierdził lokalny Sprint 03 w Fazie 2. Plac, kawiarnia, obserwatorium, osiem ras, trzej oznaczeni NPC, oskryptowany czat, AstroQuiz, Bone Hunt, lokalna ekonomia i zapis w przeglądarce. Nie rozpoczynaj integracji usług ani multiplayera bez oceny i decyzji Błażeja.
- Samodzielnie realizuj bezpieczne zmiany lokalne, instalację zależności projektu i testy. Bez zgody właściciela nie publikuj, nie twórz zasobów zdalnych, nie płać, nie konfiguruj płatnych API, nie instaluj globalnie, nie zmieniaj systemu ani gałęzi, nie rób commitów ani pushy. Uzgadniaj czynności destrukcyjne, zewnętrzne i istotne zmiany zakresu.
- Nie kopiuj cudzych gier ani zasobów. Zachowuj własny charakter Kenza, widoczne oznaczenia NPC, możliwość gry bez kluczy API oraz oszczędne użycie danych. Rejestruj źródła i licencje w [ASSETS.md](docs/ASSETS.md). Nie twórz fikcyjnych graczy ani liczników aktywności.

## Praca i weryfikacja

1. Rozwijaj małe, grywalne etapy. Rozdzielaj symulację TypeScript, mapę, renderowanie Phaser, interfejs React, zapis i logikę nagród. Przed zmianami zależności sprawdzaj wersje, kompatybilność i oficjalną dokumentację.
2. Na Windows użyj `npm.cmd ci` przy pierwszej instalacji, a następnie `npm.cmd run dev`. Testuj na `http://127.0.0.1:5173`. Nie wystawiaj serwera poza komputer właściciela.
3. Uruchom kolejno `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` i `npm.cmd run e2e`. Playwright uruchamia podgląd gotowego buildu na porcie 4173 z Chrome. Dla zainstalowanego Chromium Playwright ustaw w bieżącym PowerShellu `$env:PW_CHANNEL='chromium'`.
4. Sprawdzaj rzeczywiste zrzuty desktopowe i mobilne, konsolę, klawiaturę, dotyk, kolizje, rozmowę, ponowną rozgrywkę i wczytanie zapisu. Rozróżniaj emulację i fizyczne urządzenia. Podawaj warunki pomiarów.
5. Aktualizuj krótką dokumentację, PROGRESS i CHANGELOG. Raportuj stan, testy, wygląd i sterowanie, bezpieczeństwo oraz jeden kolejny krok z proponowanym promptem. Wymień ograniczenia i niewykonane testy. Gdy potrzebujesz działania właściciela, podaj jeden konkretny krok oraz oczekiwany rezultat.
