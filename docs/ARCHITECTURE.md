# Architektura lokalnej gry · v0.2.0

Vite buduje aplikację TypeScript. React zarządza ekranami i profilem. Phaser rysuje jedną scenę w Canvas 2D przez cały spacer. Symulację, nawigację i reguły nagród można testować bez przeglądarki.

| Moduł w `src` | Odpowiedzialność |
| --- | --- |
| `App.tsx`, `Panels.tsx`, `Chooser.tsx` | Menu, natywne okna dialogowe, ustawienia, walidacja pseudonimu, wybór rasy. |
| [Town.tsx](../src/Town.tsx) | Ładowany przez `React.lazy`. Łączy symulację z interfejsem, steruje pauzą i otwiera okna po dotarciu do celu. |
| [walk.ts](../src/walk.ts) | Stan spaceru, zmiana lokacji, zegar, obecność mieszkańców, podejście do obiektów i postęp Bone Hunt. |
| [locations.ts](../src/locations.ts), `plaza.ts`, `world/map.ts` | Wymiary i grafika lokacji, punkty startowe, przeszkody, trasy NPC, przejścia i obiekty. |
| [world/](../src/world) | Ruch w bieżącej lokacji, kolizje, wyznaczanie drogi, patrole i zasięg rozmowy. |
| [scene.ts](../src/scene.ts), `input.ts`, `appearance.ts`, `labels.ts` | Kamera, grafiki postaci, rozmieszczenie podpisów, obsługa klawiatury i wskaźnika. |
| `dialogue.ts`, `Conversation.tsx` | [Rozmowy i znajomości](NPC_SYSTEM.md). |
| `quiz/`, `Astro.tsx`, `breeds.ts`, `Activities.tsx`, `audio.ts` | Rekomendacja rasy, losowanie i ocena rundy, atrakcje, widok poszukiwań oraz dźwięki Web Audio. |
| `Cafe.tsx`, `economy.ts`, `save.ts` | Sklep, plecak, [reguły ekonomii](ECONOMY.md), migracja i walidacja profilu. |

## Od wyboru celu do zmiany mapy

1. `Town` tworzy jeden obiekt `Walk` na spacer. Scena wczytuje grafiki placu, kawiarni, obserwatorium i postaci. Aktywną mapę obsługuje `walk.world`.
2. Punkt `Spot` rozdziela położenie ikony (`marker`) od miejsca dostępnego dla psa (`approach`). Opcjonalne `to` wskazuje docelową lokację. E wybiera kolejno dostępną kość, obiekt lub najbliższego rozmówcę. Ręczne sterowanie anuluje automatyczne podejście.
3. `World` sprawdza cały odcinek ruchu względem prostokątów i elips z marginesem 12 px. W razie przeszkody [nawigacja](../src/world/navigation.ts) przeszukuje wszerz siatkę co 18 px, upraszcza ścieżkę i przybliża niedostępny cel osiągalnym punktem.
4. Po dojściu do drzwi `Walk` czyści starą trasę i tworzy nowy `World`. We wnętrzu pies zaczyna przy wejściu. Po wyjściu wraca pod właściwy budynek. Jeśli gracz wybrał NPC w profilu, `Walk` wyznacza dalszą drogę do rozmówcy, także przez plac między budynkami.

## Phaser i React

W każdej aktywnej klatce scena wywołuje `Walk.update` z kierunkiem ruchu. Krok czasu jest ograniczony do 0,1 s. Otwarty panel lub ukryta karta zatrzymuje symulację. Utrata fokusu przerywa marsz. Przy zmianie `World` Phaser podmienia tło i powiązania grafik z postaciami oraz ukrywa stare znaczniki. Kadr zależy od rozmiaru mapy i pozycji gracza, a kolejność rysowania psów od współrzędnej Y ich łap.

React otrzymuje zmianę dostępnej interakcji oraz zdarzenia dotarcia do celu, przejścia, zmiany pory i ukończenia poszukiwań. `useEffectEvent` umożliwia użycie aktualnego profilu bez ponownego montowania sceny. Phaser ustawia etykiety w DOM z uwzględnieniem przycisków i sylwetek. Wyjście do menu odłącza obserwator rozmiaru i obsługę wejścia oraz kończy pracę instancji Phaser.

## Dane i granice

[Zapis](../src/save.ts) zachowuje klucz `pawtown.profile.v1`. Przy odczycie przenosi profil 0.1.x do wersji danych 2 w pamięci. Przy kolejnej zmianie zapisuje zweryfikowany profil wraz z saldem, ekwipunkiem, znacznikami nagród i pamięcią mieszkańców. Preferencje pozostają osobno. Pozycje postaci, pora dnia i rozpoczęte rundy znikają po wyjściu do menu.

Jeśli pamięć przeglądarki jest niedostępna, można grać w bieżącej sesji. Gra chroni uszkodzony zapis przed nadpisaniem do jego świadomego usunięcia. Dane lokalne może zmienić użytkownik. Przyszły serwer musiałby sam rozstrzygać ruch, wyniki i operacje na saldzie. Zobacz [model zagrożeń](SECURITY.md).
