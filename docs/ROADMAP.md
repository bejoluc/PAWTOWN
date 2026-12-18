# Plan rozwoju

Ten plan określa zakres kolejnych etapów. Wykonane testy i bieżące ograniczenia są w [PROGRESS.md](PROGRESS.md).

| Faza | Zakres i kryterium przejścia |
| --- | --- |
| 0 · Fundamenty | Sprawdzić środowisko i zgodność bibliotek, uruchomić projekt lokalnie, ustalić kierunek oprawy, dokumentację i zestaw testów. |
| 1 · Pierwsza grywalna wersja | Od ekranu z Kenzem przez quiz lub samodzielny wybór jednej z ośmiu ras do spaceru, spotkań z trzema NPC i AstroQuizu. Sprawdzić klawiaturę, dotyk, kolizje, ruch mieszkańców, wynik i pojedynczą nagrodę po ponownym uruchomieniu. Wykonać build, testy i ocenę wizualną. |
| 2 · Żyjący świat | Zacząć od [lokalnego spaceru z sześcioma NPC](LIVING_WORLD.md). Rozbudowę relacji, personalizację, animacje i drugą aktywność Bone Hunt zaplanować po sprawdzeniu tego spaceru. |
| 3 · Multiplayer | Po decyzji właściciela wybrać backend, ocenić Supabase i zaktualizować [model zagrożeń](SECURITY.md). Wdrożyć konta, autorytatywny serwer, obecność, ruch, czat, znajomości, zaproszenia i moderację. Zweryfikować bezpieczeństwo i synchronizację w co najmniej dwóch niezależnych klientach. |
| 4 · Społeczność | Rozwinąć grupy, współpracę, personalizację i propozycje znajomości za zgodą obu stron. Testować cofnięcie zgody i działanie blokad. |
| 5 · Zamknięta alfa | Przed zaproszeniem testerów przeprowadzić audyt bezpieczeństwa, sprawdzić ochronę wieku, moderację, wydajność i różne urządzenia. Określić koszty, zasady prywatności i minimalny zakres telemetrii. |
| 6 · Publiczna beta | Po stabilizacji i odrębnej zgodzie właściciela wdrożyć grę. Zbierać uwagi, analizować powroty graczy, ustalać plan wydarzeń i kosmetyki. |

## Przejście do Fazy 2

- **Sprint 02 · v0.1.1.** Stabilizacja Fazy 1, indywidualny wygląd Kenza, czytelność etykiet, sterowanie, audyt i CI. Zakres weryfikacji i otwarte problemy podaje [raport](PROGRESS.md).
- **Proponowany Sprint 03 · v0.2.0.** Sześciu mieszkańców na tej samej mapie, trzy pory symulacji, rozmowy w parach, czat z NPC działający bez modelu, usuwalna pamięć i zadanie „Siódma gwiazda”. Warunkiem odbioru jest przejście całej historii lokalnie z zachowaniem postępu 0.1.x. [Projekt, kryteria odbioru i prompt](LIVING_WORLD.md).
- **Osobna decyzja po ocenie v0.2.0.** Ewentualny eksperyment z modelem lokalnym wymaga zgody Błażeja, określenia limitów i porównania jakości względem dialogów oskryptowanych.

Plan nie upoważnia do uruchomienia integracji, utworzenia zdalnych zasobów, poniesienia kosztów ani publikacji.
