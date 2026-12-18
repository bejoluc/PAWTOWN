# PawTown 0.1.1

*Every dog is its own universe.*

Lokalna gra solo po polsku dla dorosłych. Wybierz psa, poznaj trzech mieszkańców i spróbuj zdobyć pierwszą nagrodę w AstroQuizie Kenza. Do gry nie potrzeba konta, serwera bazy danych ani klucza API.

![Widok placu w przeglądarce](docs/screenshots/v0.1.1/1366world.jpg)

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
2. Użyj WASD, strzałek lub wskaż punkt na mapie. Dotyk działa przez wskazanie celu. Gwiazdki oznaczają interaktywne obiekty.
3. Kliknij **Poznaj Kenza** lub wybierz dowolnego psa NPC. W pobliżu działa też E. Zamknij okno przez Esc lub ×.
4. U Kenza wybierz **Zagraj w AstroQuiz**. Po ostatnim pytaniu wybierz **Zobacz wynik**, aby zapisać rezultat. Pierwsze 4/6 lub więcej dają 20 monet. Profil pod portretem psa pozwala zmienić postać i odwiedzić każdego mieszkańca.
5. Ustawienia pod ikoną koła zębatego umożliwiają ograniczenie animacji, wyłączenie efektów dźwiękowych, powrót do menu i skasowanie lokalnego profilu.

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
- [Mechaniki](docs/GAME_DESIGN.md) · [Postacie](docs/CHARACTERS.md) · [Zachowanie NPC](docs/NPC_SYSTEM.md) · [Źródła pytań](docs/ASTRO_SOURCES.md)
- [Architektura](docs/ARCHITECTURE.md) · [Decyzje](docs/DECISIONS.md) · [Model zagrożeń](docs/SECURITY.md)
- [Oprawa](docs/ART_DIRECTION.md) · [Źródła i licencje](docs/ASSETS.md) · [Zasady dalszej pracy](AGENTS.md)
- [Test na fizycznym telefonie](docs/PHONE_TEST.md) · [Plan Living World](docs/LIVING_WORLD.md) · [Workflow CI](.github/workflows/ci.yml)
