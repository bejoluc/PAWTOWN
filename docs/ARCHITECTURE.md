# Architektura lokalnej gry

Vite buduje aplikację TypeScript. React zarządza ekranami i danymi profilu. Phaser rysuje scenę w Canvas 2D. Symulacja nie zależy od renderera ani przeglądarki.

| Moduł w `src` | Odpowiedzialność |
| --- | --- |
| `App.tsx`, `Panels.tsx`, `Chooser.tsx` | Menu, natywne okna dialogowe, ustawienia, walidacja pseudonimu, wybór rasy. |
| `Town.tsx` | Ładowany przez React.lazy. Montuje pojedynczą scenę, steruje HUD-em, rozmową i pauzą. |
| `scene.ts`, `input.ts` | Skalowanie do okna, przeliczenie wskaźnika na współrzędne mapy, wejście klawiaturą, wygląd postaci i otoczenia. |
| `appearance.ts`, `labels.ts` | Indywidualna grafika i skala mieszkańca z domyślną grafiką rasy. Dopasowanie etykiet w pikselach ekranu do widocznych sylwetek i przycisków. |
| `plaza.ts`, `world/map.ts` | Punkty startowe, przeszkody, trasy i obiekty do obejrzenia. |
| `world/index.ts`, `world/navigation.ts` | Ruch, wykrywanie wolnego odcinka, szukanie trasy i interakcje. |
| `dialogue.ts` | Scenariusze i kontrakt dostawcy odpowiedzi. Szczegóły w [NPC_SYSTEM](NPC_SYSTEM.md). |
| `quiz/`, `Astro.tsx`, `breeds.ts` | Pytania, punktacja, rekomendacja oraz widok rundy. |
| `save.ts`, `audio.ts` | Wersjonowane dane w localStorage oraz krótkie sekwencje Web Audio po akcji użytkownika. |

## Pętla świata

1. React utrzymuje instancję `World` przez czas jednego spaceru. Phaser ładuje mapę i sprite’y. Wspólny obiekt sterowania zawiera flagi pauzy i ograniczenia animacji oraz bieżącą rasę.
2. `World.update(dt, vector)` otrzymuje sekundy z limitem 0,1. Kierunek z klawiatury przerywa automatyczną trasę. Kliknięcie najpierw sprawdza widoczność odcinka, a przy przeszkodzie uruchamia BFS na siatce co 18 px i upraszcza ścieżkę. Niedostępny cel jest przybliżany osiągalnym punktem.
3. Pozycja oznacza środek łap. Ruch testuje cały odcinek względem prostokątów i elips z marginesem 12 px. Postacie mogą się mijać bez blokowania drogi. Mieszkaniec czeka na podejście, a gra otwiera dialog w zasięgu 106 px bez przeszkody. Otwarcie okna wstrzymuje symulację.
4. [Odstęp](../src/world/spacing.ts) między graczem a NPC ma kształt elipsy o półosiach 94 i 70 px. Pies może zejść w bok po sprawdzeniu terenu i dalszej trasy. Wąskie przejście ma pierwszeństwo. Wybrany rozmówca czeka. Reguła nie obsługuje jeszcze par NPC.
5. Phaser aktualizuje sprite’y i pozycje etykiet w DOM. Rozmiary podpisów są mierzone po zmianie układu. Dla każdej postaci sprawdzane są pozycje pod, nad i obok niej. Dotknięcie sylwetki korzysta ze współrzędnych mapy, a podpis jest niezależnym przyciskiem. Miejsca interakcji wynikają z `landmarkIds`, więc mieszkaniec nie musi mieć budynku.
6. Do Reacta trafiają zdarzenia zmiany bliskości, gotowości lub interakcji. Utrata fokusu lub ukrycie karty przerywa ruch gracza. Wyjście do menu odłącza obserwator rozmiaru, zdarzenia i instancję Phaser.

## Dane i granice

Spotkanie zapisuje się przy wyjściu z rozmowy lub rozpoczęciu AstroQuizu. Najlepszy wynik aktualizuje się po zatwierdzeniu ostatniej odpowiedzi. Pozycje i rozpoczęte rundy są ulotne. Przeglądarka z wyłączoną pamięcią umożliwia grę na czas sesji. Zapis o nieprawidłowym formacie wymaga świadomego usunięcia w ustawieniach, zanim nowy profil zostanie utrwalony.

Na tym etapie nie ma klientów sieciowych, uwierzytelniania, systemu zadań, synchronizacji ani usług AI. Późniejsze wydzielenie serwera wymaga walidacji komend i nadania serwerowi kontroli nad wynikami oraz nagrodami. Nie importować lokalnego rekordu jako zaufanego stanu. Zobacz [model zagrożeń](SECURITY.md).
