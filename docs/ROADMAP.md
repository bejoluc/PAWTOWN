# Plan rozwoju

Ten plan określa zakres kolejnych etapów. Wykonane testy i bieżące ograniczenia są w [PROGRESS.md](PROGRESS.md).

| Faza | Zakres i kryterium przejścia |
| --- | --- |
| 0 · Fundamenty | Sprawdzić środowisko i zgodność bibliotek, uruchomić projekt lokalnie, ustalić kierunek oprawy, dokumentację i zestaw testów. |
| 1 · Pierwsza grywalna wersja | Od ekranu z Kenzem przez quiz lub samodzielny wybór jednej z ośmiu ras do spaceru, spotkań z trzema NPC i AstroQuizu. Sprawdzić klawiaturę, dotyk, kolizje, ruch mieszkańców, wynik i pojedynczą nagrodę po ponownym uruchomieniu. Wykonać build, testy i ocenę wizualną. |
| 2 · Żyjący świat | Po ocenie prototypu rozwinąć lokalną symulację do sześciu NPC. Dodać harmonogramy, relacje, usuwalną pamięć, animacje, personalizację i zadania. Drugą aktywnością będzie Bone Hunt. Lokalny model językowy jest opcjonalny. |
| 3 · Multiplayer | Po decyzji właściciela wybrać backend, ocenić Supabase i zaktualizować [model zagrożeń](SECURITY.md). Wdrożyć konta, autorytatywny serwer, obecność, ruch, czat, znajomości, zaproszenia i moderację. Zweryfikować bezpieczeństwo i synchronizację w co najmniej dwóch niezależnych klientach. |
| 4 · Społeczność | Rozwinąć grupy, współpracę, personalizację i propozycje znajomości za zgodą obu stron. Testować cofnięcie zgody i działanie blokad. |
| 5 · Zamknięta alfa | Przed zaproszeniem testerów przeprowadzić audyt bezpieczeństwa, sprawdzić ochronę wieku, moderację, wydajność i różne urządzenia. Określić koszty, zasady prywatności i minimalny zakres telemetrii. |
| 6 · Publiczna beta | Po stabilizacji i odrębnej zgodzie właściciela wdrożyć grę. Zbierać uwagi, analizować powroty graczy, ustalać plan wydarzeń i kosmetyki. |

**Granica pierwszej sesji przypada po Fazie 1.** Pozostałe etapy wymagają osobnego zakresu prac. Plan nie upoważnia do uruchomienia integracji, utworzenia zdalnych zasobów, poniesienia kosztów ani publikacji.
