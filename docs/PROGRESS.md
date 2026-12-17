# PawTown 0.1.0 · 17 grudnia 2026

## Status

**Faza 0.** Start z pustego katalogu bez repozytorium. Zainstalowano lokalne zależności i skonfigurowano projekt, formatowanie, testy oraz build. Nie zmieniano systemu, pakietów globalnych ani gałęzi. Nie utworzono repozytorium, zdalnych zasobów ani commitów.

**Faza 1.** Działa lokalna pętla gry od ekranu z Kenzem po rekord i ponowną wizytę. Do wyboru jest osiem ras oraz dobrowolny quiz z 12 pytaniami. Na wspólnej mapie chodzą Kenzo, Biscuit i Mochi. Można obejrzeć drzwi kawiarni, obserwatorium i piłkę w parku. Postacie pamiętają wcześniejsze spotkanie. Kenzo prowadzi sześć pytań AstroQuizu na trzech poziomach. Nagroda 20 monet jest jednorazowa od 4/6.

**Granica zakresu.** Animacje są uproszczone. Nie ma pełnych cykli chodu, dobowych harmonogramów, bogatych relacji, wnętrz, wydawania monet ani drugiej minigry. Dialogi są oskryptowane. Nie uruchomiono usług AI, kont, czatu, multiplayera, płatności, testów publicznych ani wdrożenia.

## Kontrola jakości

Windows, Node.js 25.2.1, npm 11.6.2, Git 2.52.0.windows.1, Playwright 1.66.0 i Chrome 158.0.8127.109. Pełne polecenia w [README](../README.md).

| Sprawdzenie | Wynik |
| --- | --- |
| TypeScript, ESLint, Prettier | Typecheck i lint bez błędów. Uruchomiono formatowanie. |
| Vitest | 33/33. Ruch, granice, kolizje odcinków, trasy, patrole, podejście do NPC, dialogi, wybór rasy, wyniki, powtórki, walidacja profilu. |
| Produkcyjny build Vite | Sukces. Ostrzeżenie o dużym module Town. Główny JS 243,57 kB, po gzip 78,57 kB. Ładowany osobno świat z Phaserem 1567,53 kB, po gzip 421,65 kB. |
| Playwright na buildzie | 6/6 w 30,4 s. Przejście quizu osobowości i zmiana wyboru, odrzucenie pseudonimu z HTML, WASD i strzałki, E, Esc, wszyscy rozmówcy, kawiarnia, dwie wygrane i jedno saldo po odświeżeniu, edycja i usuwanie profilu, uszkodzony zapis, preferencje, powrót z menu, symulowany dotyk i obrót. Brak błędów konsoli aplikacji i wyjątków strony. |
| Instalacja npm | 0 zgłoszonych podatności podczas instalacji. To wynik automatycznej kontroli pakietów. |

Poprawiono wejście do parku, granicę za stawem, odstęp ikon od logo, wysokość okna rozmowy, kadr tabletu i obsługę jednocześnie uszkodzonych preferencji oraz profilu. Po zmianie sposobu uruchamiania podglądu testy samodzielnie zwalniają port 4173. Narzędzie raportowało ostrzeżenie o zmiennych NO_COLOR i FORCE_COLOR przy uruchomieniu procesu testowego.

## Ocena wyglądu i sterowania

[Start desktop](screenshots/1366home.jpg) · [Start telefon](screenshots/390home.jpg) · [Wybór psa](screenshots/390chooser.jpg) · [Plac](screenshots/1366world.jpg) · [Rozmowa z Kenzem](screenshots/1366kenzo.jpg) · [AstroQuiz](screenshots/390astro.jpg)

Na komputerze widać wszystkie trzy strefy, a nowy gracz może od razu podejść do Kenza. Pionowy ekran pokazuje wycinek mapy. Przyciski w profilu pomagają odnaleźć NPC poza kadrem. Przy ruchu z klawiatury można wejść na inną postać, bo przeszkodami są elementy otoczenia. Przy dużym zbliżeniu postaci etykiety mogą się przesłaniać. Na najwęższych ekranach dialog zajmuje większość wysokości.

Oglądano zrzuty w rozmiarach 1366 × 768, 1024 × 768, 844 × 390, 390 × 844, 320 × 568 i 768 × 1024. Nie testowano fizycznego telefonu, Safari, Firefoksa, czytnika ekranu, jakości dźwięku ze słuchu ani wielogodzinnej sesji.

## Krótki pomiar wydajności

Lokalny podgląd produkcyjny Vite, Chrome headless, Ryzen 5 7235HS, współczynnik pikseli 1, nowy kontekst na każdy widok, bez ograniczania procesora i sieci. Jedna próbka na widok. Podczas trzymania D przez około 3 s policzono wywołania Canvas 2D drawImage dla tła 1536 × 1024. Osobno zmierzono 95. percentyl odstępów requestAnimationFrame. Liczba wywołań rysowania nie potwierdza liczby klatek fizycznie wyświetlonych.

| Widok | Wywołania rysowania mapy/s | Odstęp rAF p95 | Od kliknięcia wejścia do widoczności przycisku Kenza | Transfer zasobów menu / łącznie po wejściu |
| --- | --- | --- | --- | --- |
| 1366 × 768 | 144 | 7,1 ms | 1,11 s | 0,88 / 2,24 MB |
| 390 × 844, emulacja | 144 | 7,0 ms | 0,94 s | 0,81 / 2,17 MB |

Transfer to suma transferSize z Resource Timing bez głównego dokumentu w lokalnym podglądzie. Wynik nie opisuje hostingu publicznego. Oba pomiary dotyczą tego samego komputera.

## Bezpieczeństwo

Gra wykorzystuje jeden lokalny profil. Waliduje jego strukturę, ogranicza pseudonim i nie zapisuje treści rozmów ani odpowiedzi osobowościowych. Usuwanie profilu wymaga potwierdzenia. Modyfikacja danych w narzędziach przeglądarki nadal jest możliwa. Brak weryfikacji wieku. Zobacz [model zagrożeń](SECURITY.md) przed projektowaniem zdalnej rozgrywki.

## Następny krok

Najpierw ocenić pierwszy spacer na rzeczywistym telefonie. Bez dostępu do urządzenia agent może przygotować scenariusz, sprawdzić dodatkowe proporcje ekranu i wprowadzić poprawki po uwagach Błażeja. Spodziewany rezultat to lista konkretnych problemów z dotykiem, czytelnością i wydajnością przed decyzją o Fazie 2.

Proponowany prompt do nowej sesji

> Przeczytaj AGENTS.md i docs/PROGRESS.md. Zostań przy lokalnej Fazie 1. Przeprowadź przegląd mobilny od wyboru postaci po nagrodę, pomóż mi sprawdzić grę na fizycznym telefonie i popraw wykryte problemy. Nie udostępniaj serwera w sieci bez mojej zgody. Powtórz testy, uzupełnij raport i zatrzymaj się przed Fazą 2.
