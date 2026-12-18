# Plan rozwoju

Ten plan określa zakres kolejnych etapów. Wykonane testy i bieżące ograniczenia są w [PROGRESS.md](PROGRESS.md).

| Faza | Zakres i kryterium przejścia |
| --- | --- |
| 0 · Fundamenty | Sprawdzić środowisko i zgodność bibliotek, uruchomić projekt lokalnie, ustalić kierunek oprawy, dokumentację i zestaw testów. |
| 1 · Pierwsza grywalna wersja | Od ekranu z Kenzem przez quiz lub samodzielny wybór jednej z ośmiu ras do spaceru, spotkań z trzema NPC i AstroQuizu. Sprawdzić klawiaturę, dotyk, kolizje, ruch mieszkańców, wynik i pojedynczą nagrodę po ponownym uruchomieniu. Wykonać build, testy i ocenę wizualną. |
| 2 · Żyjący świat | Zatwierdzony Sprint 03 obejmuje lokalny plac, dwa wnętrza, trzech NPC, rozmowy, dwie zabawy i ekonomię. Ocenić przejścia, sterowanie mobilne, migrację i trwałość nagród. |
| 3 · Multiplayer | Po decyzji właściciela wybrać backend, ocenić Supabase i zaktualizować [model zagrożeń](SECURITY.md). Wdrożyć konta, autorytatywny serwer, obecność, ruch, czat, znajomości, zaproszenia i moderację. Zweryfikować bezpieczeństwo i synchronizację w co najmniej dwóch niezależnych klientach. |
| 4 · Społeczność | Rozwinąć grupy, współpracę, personalizację i propozycje znajomości za zgodą obu stron. Testować cofnięcie zgody i działanie blokad. |
| 5 · Zamknięta alfa | Przed zaproszeniem testerów przeprowadzić audyt bezpieczeństwa, sprawdzić ochronę wieku, moderację, wydajność i różne urządzenia. Określić koszty, zasady prywatności i minimalny zakres telemetrii. |
| 6 · Publiczna beta | Po stabilizacji i odrębnej zgodzie właściciela wdrożyć grę. Zbierać uwagi, analizować powroty graczy, ustalać plan wydarzeń i kosmetyki. |

## Faza 2 · stan i decyzje

- **Sprint 02 · v0.1.1.** Zakończono stabilizację pierwszego spaceru, indywidualny wygląd Kenza, poprawki mobilne i workflow CI.
- **Sprint 03 · v0.2.0.** Gotowy do lokalnego odbioru. [Raport i galeria](PROGRESS.md) obejmują grywalne wnętrza, plan dnia trzech mieszkańców, czat, AstroQuiz, Bone Hunt, plecak i migrację. Warto przejść [test na telefonie](PHONE_TEST.md) i sprawdzić klawiaturę ekranową, płynność oraz czas pierwszego wejścia na plac.
- **Sprint 04 · propozycja do decyzji Błażeja.** „Siódma gwiazda” połączy istniejące atrakcje w jedno krótkie zadanie. Kryteria odbioru obejmują dowolną kolejność wskazówek, grę bez monet, wznowienie po odświeżeniu, jeden finał i zgodność zapisów. Testy powinny objąć także pominięcie zadania i ponowne odwiedziny po finale.
- **Późniejsze propozycje.** Powiększenie obsady, rozmowy w parach i eksperyment z modelem lokalnym wymagają osobnej oceny. Przed rozbudową obsady zmierzyć obciążenie i sprawdzić zachowanie etykiet na zatłoczonych trasach. [Pierwotny projekt](LIVING_WORLD.md) zachowano jako materiał koncepcyjny.

### Proponowany prompt do Sprintu 04

> Przeczytaj AGENTS.md i aktualną dokumentację. Sprawdź stan Git i wyniki bazowe v0.2.0. Zrealizuj lokalny Sprint 04 „Siódma gwiazda”. Połącz serwetkę Biscuita, trop Mochiego i mapę Kenza w dobrowolną zagadkę dla trzech obecnych NPC. Pozwól odkrywać wskazówki w dowolnej kolejności, przerwać spacer i wrócić po odświeżeniu. Zapisuj tylko postęp zadania. Zachowaj profile 0.1.x i v2, obie nagrody, saldo i plecak. Finał ma działać także przy zerowym saldzie. Sprawdź klawiaturę, mysz, dotyk w obu orientacjach, testy jednostkowe i E2E, zrzuty, konsolę i dokumentację. Bez usług zewnętrznych, modeli AI, multiplayera, płatności, LAN, publikacji, operacji destrukcyjnych, zmian gałęzi, commitów i pushy.

Plan nie upoważnia do uruchomienia integracji, utworzenia zdalnych zasobów, poniesienia kosztów ani publikacji.
