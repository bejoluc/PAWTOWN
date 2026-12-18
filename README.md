# PawTown 0.2.0

*Every dog is its own universe.*

Lokalna gra solo po polsku dla dorosłych. Przyjrzyj się rysunkowi na serwetce Biscuita, dopasuj go do gwiazd w obserwatorium Kenza i odszukaj trzy kości w parku Mochiego. Do gry nie potrzeba konta, serwera bazy danych ani klucza API.

![Kenzo i Łatka w obserwatorium](docs/screenshots/v0.2.0/1366-observatory.jpg)

## Start w PowerShellu

Na tym komputerze zależności zostały już zainstalowane. Jeśli [gra na porcie 5173](http://127.0.0.1:5173/) się otwiera, możesz od razu zagrać. Po zatrzymaniu serwera uruchom go ponownie z katalogu projektu.

```powershell
Set-Location -LiteralPath 'X:\PAWTOWN'
npm.cmd run dev
```

Otwórz [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Zostaw terminal otwarty. Ctrl+C zatrzymuje uruchomiony w nim serwer. Jeśli port jest zajęty, najpierw sprawdź adres w przeglądarce. Aplikacja używa stałego adresu, ponieważ zmiana hosta lub portu daje odrębny zapis.

W nowej kopii projektu przed pierwszym startem wykonaj `npm.cmd ci` z dostępem do npm. Zależności i ich wersje są w `package-lock.json`. Do świeżego środowiska wybierz Node.js 24 LTS, zgodnie z konfiguracją CI. Wersje użyte podczas prób są w [raporcie](docs/PROGRESS.md).

## Pierwszy spacer

1. Kliknij **Zagraj**. Wybierz jedną z ośmiu ras albo zrób quiz. Wpisz pseudonim i kliknij **Wejdź do gry**.
2. Kliknij, dotknij celu lub ruszaj się za pomocą WASD i strzałek. Podejdź do drzwi i naciśnij **E** albo przycisk na dole. Kliknij nazwę lokacji u góry ekranu, aby otworzyć **Przewodnik**. Wybierz cel i poczekaj, aż pies do niego dotrze.
3. Dotknij mieszkańca z oznaczeniem **NPC** lub wybierz go w profilu pod portretem psa. Zapytaj „Gdzie jesteśmy?”. Przy kolejnej rozmowie wybierz **Wróć do tematu**. Odpowiedzi są oskryptowane. Esc lub × zamyka okno.
4. Odwiedź **Obserwatorium**, przyjrzyj się planetom i zagraj w **AstroQuiz**. Zatwierdź rundę przez **Zobacz wynik**. Pierwsze 4/6 lub więcej dają 20 monet. Wróć przez **Wyjdź na plac**. Wybierz **Bone Hunt** i podążaj za wskazówkami. Pierwsze trzy kości dają 12 monet.
5. W **Kawiarni Biscuita** podejdź do lady, kup ciastko za 5 monet i dotknij salda, by otworzyć plecak. Naciśnij **Użyj**. Powtórzenie gry po wydaniu monet nie odnawia nagród.
6. Ustawienia pod ikoną koła zębatego umożliwiają ograniczenie animacji, wyłączenie efektów dźwiękowych, powrót do menu i skasowanie lokalnego profilu.

## Weryfikacja

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run e2e
```

Ostatnie polecenie sprawdza aktualną zawartość `dist` w lokalnym Chrome i samo uruchamia podgląd na porcie 4173. Jeśli zamiast Chrome masz Chromium zgodne z Playwright, ustaw w bieżącym terminalu `$env:PW_CHANNEL='chromium'`. Do ręcznego oglądania buildu służy `npm.cmd run preview`. Zatrzymaj podgląd przed testami E2E. Podgląd i tryb developerski mają różne zapisy. Formatowanie kodu uruchomisz przez `npm.cmd run format`.

## Dokumentacja

- [Raport, zrzuty i ograniczenia](docs/PROGRESS.md) · [Historia zmian](CHANGELOG.md) · [Kolejne etapy](docs/ROADMAP.md)
- [Mechaniki](docs/GAME_DESIGN.md) · [Monety i plecak](docs/ECONOMY.md) · [Postacie](docs/CHARACTERS.md) · [Zachowanie NPC](docs/NPC_SYSTEM.md) · [Źródła pytań](docs/ASTRO_SOURCES.md)
- [Architektura](docs/ARCHITECTURE.md) · [Decyzje](docs/DECISIONS.md) · [Model zagrożeń](docs/SECURITY.md)
- [Oprawa](docs/ART_DIRECTION.md) · [Źródła i licencje](docs/ASSETS.md) · [Zasady dalszej pracy](AGENTS.md)
- [Test na fizycznym telefonie](docs/PHONE_TEST.md) · [Pierwotna koncepcja Living World](docs/LIVING_WORLD.md) · [Workflow CI](.github/workflows/ci.yml)
