# PawTown 0.2.0 · 18 grudnia 2026

## Sprint 03 · Living World i wnętrza

[Uruchom na tym komputerze](http://127.0.0.1:5173/) · [Start i sterowanie](../README.md) · [Test telefonu przez USB](PHONE_TEST.md) · [Zmiany](../CHANGELOG.md) · [Plan i prompt](ROADMAP.md)

Błażej zatwierdził lokalny zakres Fazy 2 z trzema mieszkańcami. Na początku prac wersja 0.1.1 była zapisana w `f0f3444` na `main`. Drzewo było czyste, lokalna gałąź wyprzedzała `origin/main` o jeden commit. Zmiany 0.2.0 są w katalogu roboczym. Nie zmieniano gałęzi, nie tworzono commitów ani zasobów zdalnych. Serwery gry działały tylko na `127.0.0.1`.

### Co warto sprawdzić

- **Trzy mapy.** Kliknij nazwę lokacji u góry i wybierz budynek. Możesz też podejść do drzwi i użyć E. Wewnątrz dotknij wyposażenia albo wybierz ikonę. Po wyjściu sprawdź pozycję pod drzwiami i listę mieszkańców w profilu. [Jedna scena i zmiana map](ARCHITECTURE.md).
- **Biscuit.** Odwróć serwetkę, odpocznij na kanapie, kup ciastko za 5 monet i otwórz plecak pod saldem. Po zjedzeniu ciastka porozmawiaj z gospodarzem. Powinien pamiętać zamówienie. [Katalog, nagrody i migracja](ECONOMY.md).
- **Kenzo.** Połącz gwiazdy ze szkicu, obejrzyj planety w teleskopie i obróć model. AstroQuiz losuje sześć z [24 pytań](ASTRO_SOURCES.md). Przy ponowieniu wyklucza poprzedni zestaw. Pierwsze 4/6 lub więcej dają 20 monet.
- **Mochi.** Kopnij piłkę albo rozpocznij Bone Hunt. Licznik daje wskazówki i możliwość przerwania. Nagroda 12 monet przysługuje raz za wszystkie trzy kości. Łącznie można zdobyć 32 monety. Zakupy są dobrowolne.
- **Rozmowy.** Napisz „Co lubisz?” lub „Gdzie jesteśmy?”. Po zakończeniu rozmowy i odświeżeniu wybierz „Wróć do tematu”. [NPC](NPC_SYSTEM.md) zmieniają zajęcie co minutę aktywnego spaceru. Poziom znajomości wynika ze spotkań i aktywności.

### Lokalna weryfikacja

Windows, Node.js 25.2.1, npm 11.6.2, Playwright 1.66.0. Próby wykorzystują oddzielne konteksty przeglądarki. Dane właściciela nie służyły jako próbka migracji.

| Kontrola | Wynik |
| --- | --- |
| Baza 0.1.1 | Prettier, typecheck, lint, build, 48/48 testów jednostkowych i 10/10 testów przeglądarkowych. |
| Zależności | `npm ls --depth=0` bez błędów. `npm audit` zgłosił 0 znanych podatności. Zmieniono numer gry w package.json i lockfile. Wersje pakietów pozostały te same. |
| Wersja 0.2.0 | Prettier, TypeScript, ESLint i build bez błędów. Vitest 4.1.12 zaliczył 82/82 testy w 8 plikach w 1,27 s. Vite zbudował wersję produkcyjną w 1,25 s po kontroli typów. |
| Chrome 159.0.8154.112 | Playwright 16/16 w 1,8 min na lokalnym buildzie pod adresem 127.0.0.1:4173. Jeden proces z opcjami `--forbid-only --workers=1 --global-timeout=300000`. Brak nieobsłużonych wyjątków i błędów konsoli aplikacji. |
| Serwer deweloperski 5173 | HTTP 200. Dotyk lady przy saldzie 0 pozostawił zakup niedostępny, kliknięcie teleskopu i zmiana planety pokazały Marsa. Kenzo odpowiedział na pytanie o lokację. Brak błędów konsoli aplikacji i wyjątków strony. |
| [CI](../.github/workflows/ci.yml) | Sprawdzono dotychczasową konfigurację z uprawnieniem `contents: read`, instalacją z lockfile, Node 24, Chromium i pojedynczym procesem testowym. Nie uruchamiano zdalnego zadania GitHub Actions. |

[Scenariusze E2E](../tests) obejmują wybór i edycję psa, odzyskanie fokusu, blokowanie ruchu po zmianie okna, ponowne wejście z menu, przejścia przez drzwi klawiaturą i dotykiem, kolizje, właściwy powrót i obecność gospodarza. Testy obejmują też migrację, zakup dwuklikiem, użycie przedmiotu, pamięć zamówienia, rozgrywkę po wydaniu wszystkich monet i brak kolejnej wypłaty. Przy odłączonej sieci w załadowanej rozmowie Kenzo rozpoznał pytanie o lokację. Wpis z kodem HTML pozostał tekstem i nie wpłynął na saldo. Po odświeżeniu wrócił temat rozmowy bez surowych wiadomości.

W pierwszej pełnej próbie 0.2.0 test Bone Hunt po restarcie kliknął już widoczną kość podczas podejścia. Po jej zebraniu czekał na zniknięty przycisk. Ślad Playwright pokazał licznik 1/3. Po oddzieleniu punktu kliknięcia na trawie od przycisku test przeszedł trzy razy z rzędu. Test obejmuje rezygnację, dwie ukończone rundy, jedną wypłatę i ponowne wczytanie.

### Wygląd i wydajność

- Porównanie z wersją 0.1.1 obejmowało [ekran startowy](screenshots/v0.1.1/390home.jpg), [plac w pionie](screenshots/v0.1.1/390world.jpg) i [widok na komputerze](screenshots/v0.1.1/1366world.jpg). Zachowano układ menu, perspektywę mapy, podpisy i dedykowanego Kenza. Do placu doszedł przewodnik, a małe gwiazdki zastąpiono ikonami miejsc. [Nowe ilustracje](ASSETS.md) rozróżnia złota, słoneczna kawiarnia i granatowe obserwatorium. Przesunięto oznaczenia obiektów poza sylwetki i powitania. Na wąskim ekranie kamera pokazuje wycinek mapy. Przewodnik zapewnia dojście do obiektów spoza kadru.
- Przy 844 × 390 w pierwszej wersji niektóre akcje wymagały przewinięcia okna, a profil przesuwał nagłówek pod mieszkańców. Przewodnik, profil, pomoc, ustawienia, quiz ras, drzwi i okna atrakcji korzystają teraz z szerszego układu. W dodatkowej próbie przy 568 × 320 profil, pomoc, ustawienia, wybór psa i pierwsze pytanie o rasę mieściły się bez przewijania. Przy 320 × 568 lista przewija się w pionie.
- W pionie licznik poszukiwań przykrywał miejsce, w które można było dotknąć, idąc po trzecią kość. Teraz wskazówka jest pod przewodnikiem. W poziomie podpis może się przesunąć po skosie, gdy przy górnej krawędzi zasłaniałby pysk Kenza. Dodano test rozmieszczenia etykiet oraz osobny test dotyku w pionie. Test dotyku czeka na widoczny znacznik piłki i dojazd kamery do parku. Przeszedł trzy powtórki z rzędu. W osobnej próbie przebyto całą trasę myszą przy 1366 × 768 oraz dotykiem przy 390 × 844 i 844 × 390. Każdy nowy profil otrzymał 12 monet.
- Vite ostrzega o module Town z Phaserem (1591,20 kB po minifikacji, 430,05 kB gzip). Gra ładuje go po wejściu na mapę. Obie grafiki wnętrz zajmują łącznie 1 273 890 B. Obecnie ładują się razem z placem, co pozwala przechodzić bez kolejnego pobierania map.

**Krótki pomiar lokalny.** Pomiar wykonano przed ostatnią zmianą miejsca licznika i etykiet w parku. Windows 10.0.26300, AMD Ryzen 5 7235HS, Chrome 159 bez okna, podgląd Vite na 127.0.0.1, bez ograniczenia CPU i sieci. Po jednym nowym kontekście dla każdego rozmiaru. Od kliknięcia „Wejdź do gry” do dodania przycisku przewodnika minęło 391 ms przy 1366 × 768 oraz 390 ms przy 390 × 844. Suma `transferSize` zasobów HTTP w Resource Timing wyniosła odpowiednio 3 573 876 B i 3 509 436 B. Nie wzrosła po wejściu i wyjściu z obu budynków.

W każdej lokalizacji zebrano po 3 sekundy odstępów między wywołaniami `requestAnimationFrame` przy stojącym graczu i aktywnej symulacji. We wszystkich sześciu próbach odnotowano 144 wywołania/s, 95. percentyl odstępu 7,1 ms, brak odstępów ponad 50 ms i jeden canvas. To pomiar harmonogramu przeglądarki na tym komputerze. Nie określa rzeczywistej liczby wyświetlonych klatek na telefonie ani stabilności długich sesji.

### Granice i następny krok

- Profil 0.1.x migruje w pamięci, a następna zmiana zapisuje wersję 2 pod dotychczasowym kluczem. Korzystaj z tego samego adresu, portu i jednej karty. Nie otwieraj starszej gry na przeniesionym zapisie. Ręczna zmiana danych lub konflikt kart może naruszyć postęp. [Bezpieczeństwo](SECURITY.md).
- Pamięć czatu obejmuje jeden temat na NPC. Wpis gracza jest tekstem bez uprawnień do zmiany stanu gry. Odpowiedzi są oskryptowane. Ładowanie od zera wymaga lokalnego serwera. Nie dodano integracji, kont, prawdziwych płatności ani multiplayera.
- Pozycje, pora dnia i niedokończone rundy dotyczą bieżącego spaceru. Tylko aktywna mapa symuluje kroki. Mieszkańcy mogą chwilowo na siebie nachodzić w wąskich miejscach.
- Nie sprawdzono fizycznego telefonu, Safari ani Firefoksa. Priorytetem odbioru jest [próba dotyku i klawiatury systemowej przez USB](PHONE_TEST.md). Po decyzji Błażeja proponujemy zadanie „Siódma gwiazda” z [planu Sprintu 04](ROADMAP.md).

### Galeria v0.2.0

87 zrzutów z lokalnego buildu w Chrome. Każdy z 29 widoków ma trzy kadry. Pion i poziom wykorzystują emulację dotyku. W spacerze użyto testowego profilu Łatki z wersji 0.1.x z rekordem 5/6. Stąd saldo 20 przed zakupem. Zapis obejmuje wcześniejsze spotkanie z Kenzem, więc znika przycisk „Poznaj Kenza”. Trzy końcowe kadry z poszukiwań pochodzą z osobnego nowego profilu z saldem 0. Podczas przejść i zbierania zrzutów w trzech rozmiarach nie odnotowano błędów konsoli aplikacji, wyjątków strony ani żądań HTTP do innych adresów.

| Widok | 1366 × 768 | 390 × 844 | 844 × 390 |
| --- | --- | --- | --- |
| Ekran startowy | [Komputer](screenshots/v0.2.0/1366-start.jpg) | [Pion](screenshots/v0.2.0/390-start.jpg) | [Poziom](screenshots/v0.2.0/844-start.jpg) |
| O grze | [Komputer](screenshots/v0.2.0/1366-about.jpg) | [Pion](screenshots/v0.2.0/390-about.jpg) | [Poziom](screenshots/v0.2.0/844-about.jpg) |
| Jak grać | [Komputer](screenshots/v0.2.0/1366-help.jpg) | [Pion](screenshots/v0.2.0/390-help.jpg) | [Poziom](screenshots/v0.2.0/844-help.jpg) |
| Ustawienia | [Komputer](screenshots/v0.2.0/1366-settings.jpg) | [Pion](screenshots/v0.2.0/390-settings.jpg) | [Poziom](screenshots/v0.2.0/844-settings.jpg) |
| Wybór psa | [Komputer](screenshots/v0.2.0/1366-choose.jpg) | [Pion](screenshots/v0.2.0/390-choose.jpg) | [Poziom](screenshots/v0.2.0/844-choose.jpg) |
| Quiz ras | [Komputer](screenshots/v0.2.0/1366-breed-quiz.jpg) | [Pion](screenshots/v0.2.0/390-breed-quiz.jpg) | [Poziom](screenshots/v0.2.0/844-breed-quiz.jpg) |
| Plac PawTown | [Komputer](screenshots/v0.2.0/1366-plaza.jpg) | [Pion](screenshots/v0.2.0/390-plaza.jpg) | [Poziom](screenshots/v0.2.0/844-plaza.jpg) |
| Przewodnik | [Komputer](screenshots/v0.2.0/1366-guide.jpg) | [Pion](screenshots/v0.2.0/390-guide.jpg) | [Poziom](screenshots/v0.2.0/844-guide.jpg) |
| Drzwi kawiarni | [Komputer](screenshots/v0.2.0/1366-door.jpg) | [Pion](screenshots/v0.2.0/390-door.jpg) | [Poziom](screenshots/v0.2.0/844-door.jpg) |
| Kawiarnia Biscuita | [Komputer](screenshots/v0.2.0/1366-cafe.jpg) | [Pion](screenshots/v0.2.0/390-cafe.jpg) | [Poziom](screenshots/v0.2.0/844-cafe.jpg) |
| Zakup ciastka | [Komputer](screenshots/v0.2.0/1366-menu.jpg) | [Pion](screenshots/v0.2.0/390-menu.jpg) | [Poziom](screenshots/v0.2.0/844-menu.jpg) |
| Plecak | [Komputer](screenshots/v0.2.0/1366-bag.jpg) | [Pion](screenshots/v0.2.0/390-bag.jpg) | [Poziom](screenshots/v0.2.0/844-bag.jpg) |
| Użycie ciastka | [Komputer](screenshots/v0.2.0/1366-use.jpg) | [Pion](screenshots/v0.2.0/390-use.jpg) | [Poziom](screenshots/v0.2.0/844-use.jpg) |
| Serwetka przy stoliku | [Komputer](screenshots/v0.2.0/1366-table.jpg) | [Pion](screenshots/v0.2.0/390-table.jpg) | [Poziom](screenshots/v0.2.0/844-table.jpg) |
| Kanapa | [Komputer](screenshots/v0.2.0/1366-sofa.jpg) | [Pion](screenshots/v0.2.0/390-sofa.jpg) | [Poziom](screenshots/v0.2.0/844-sofa.jpg) |
| Obserwatorium Kenza | [Komputer](screenshots/v0.2.0/1366-observatory.jpg) | [Pion](screenshots/v0.2.0/390-observatory.jpg) | [Poziom](screenshots/v0.2.0/844-observatory.jpg) |
| Teleskop | [Komputer](screenshots/v0.2.0/1366-telescope.jpg) | [Pion](screenshots/v0.2.0/390-telescope.jpg) | [Poziom](screenshots/v0.2.0/844-telescope.jpg) |
| Mapa gwiazd | [Komputer](screenshots/v0.2.0/1366-chart.jpg) | [Pion](screenshots/v0.2.0/390-chart.jpg) | [Poziom](screenshots/v0.2.0/844-chart.jpg) |
| Model planet | [Komputer](screenshots/v0.2.0/1366-model.jpg) | [Pion](screenshots/v0.2.0/390-model.jpg) | [Poziom](screenshots/v0.2.0/844-model.jpg) |
| Profil i znajomości | [Komputer](screenshots/v0.2.0/1366-profile.jpg) | [Pion](screenshots/v0.2.0/390-profile.jpg) | [Poziom](screenshots/v0.2.0/844-profile.jpg) |
| Czat z Kenzem | [Komputer](screenshots/v0.2.0/1366-chat.jpg) | [Pion](screenshots/v0.2.0/390-chat.jpg) | [Poziom](screenshots/v0.2.0/844-chat.jpg) |
| AstroQuiz | [Komputer](screenshots/v0.2.0/1366-quiz.jpg) | [Pion](screenshots/v0.2.0/390-quiz.jpg) | [Poziom](screenshots/v0.2.0/844-quiz.jpg) |
| Odpowiedź Kenza | [Komputer](screenshots/v0.2.0/1366-feedback.jpg) | [Pion](screenshots/v0.2.0/390-feedback.jpg) | [Poziom](screenshots/v0.2.0/844-feedback.jpg) |
| Wynik rundy | [Komputer](screenshots/v0.2.0/1366-result.jpg) | [Pion](screenshots/v0.2.0/390-result.jpg) | [Poziom](screenshots/v0.2.0/844-result.jpg) |
| Piłka w parku | [Komputer](screenshots/v0.2.0/1366-ball.jpg) | [Pion](screenshots/v0.2.0/390-ball.jpg) | [Poziom](screenshots/v0.2.0/844-ball.jpg) |
| Początek Bone Hunt | [Komputer](screenshots/v0.2.0/1366-hunt.jpg) | [Pion](screenshots/v0.2.0/390-hunt.jpg) | [Poziom](screenshots/v0.2.0/844-hunt.jpg) |
| Wskazówka w parku | [Komputer](screenshots/v0.2.0/1366-park.jpg) | [Pion](screenshots/v0.2.0/390-park.jpg) | [Poziom](screenshots/v0.2.0/844-park.jpg) |
| Odkrycie pierwszej kości | [Komputer](screenshots/v0.2.0/1366-bone.jpg) | [Pion](screenshots/v0.2.0/390-bone.jpg) | [Poziom](screenshots/v0.2.0/844-bone.jpg) |
| Ukończenie Bone Hunt | [Komputer](screenshots/v0.2.0/1366-won.jpg) | [Pion](screenshots/v0.2.0/390-won.jpg) | [Poziom](screenshots/v0.2.0/844-won.jpg) |

---

# Archiwum · PawTown 0.1.1 · 18 grudnia 2026

## Sprint 02 · stan do odbioru

[Uruchom grę na komputerze](http://127.0.0.1:5173/) · [Instrukcja uruchomienia](../README.md) · [Test na telefonie](PHONE_TEST.md) · [Zmiany](../CHANGELOG.md)

Na początku sprintu drzewo robocze było czyste na `main`, HEAD `00d5de2`. Zmiany pozostają lokalne. Nie wykonano commitu, przełączenia gałęzi, pushu ani publikacji. Gra wciąż działa na jednej mapie, z ośmioma rasami, trzema oznaczonymi NPC i dotychczasowym zapisem. Nie dodano usług, multiplayera ani płatności.

## Wyniki audytu i poprawki

- **Kenzo.** Wcześniej gracz i przewodnik mogli mieć tę samą grafikę husky. [Nowa ilustracja](../public/npcs/kenzo.webp) ma bujną grzywę, uniesioną łapę, długą apaszkę i złotego Saturna. Widać ją w świecie, rozmowie i odpowiedziach AstroQuizu. [Rejestr wyglądu](../src/appearance.ts) pozwala dobrać osobny plik i rozmiar dla NPC. Zachowano wszystkie dotychczasowe grafiki. [Źródła](ASSETS.md).
- **Małe ekrany.** W orientacji poziomej po wpisaniu nazwy znikała część formularza. Zmniejszono wysokość siatki ras. Długi podpis mógł przykryć drugiego psa. Skracamy go wizualnie, zachowujemy w profilu i dobieramy położenie po zmianie rozmiaru. Podpisy omijają też obiekty interaktywne. W [próbie przy kawiarni](screenshots/v0.1.1/1366cafe.jpg) podpis Biscuita przesunął się w lewo i kliknięcie środka gwiazdki otworzyło kawiarnię.
- **Sterowanie.** Dotyk sylwetki korzysta z jej położenia na mapie. Mieszkańcy ustępują graczowi. Utrata fokusu przerywa ruch po trasie i z klawiatury. Zamknięcie dialogu przywraca fokus, a kolejne pytanie AstroQuizu przenosi go na nagłówek. Powrót z menu pozostawia jedną scenę.
- **Dane i zależności.** Bez zmian schematu profilu i wersji zależności. Sprawdzono odczyt danych 0.1.0, odrzucanie niepoprawnego zapisu i jednokrotną nagrodę. Ręczna zmiana rekordu i konflikty równoległych kart są nadal możliwe. [Bezpieczeństwo](SECURITY.md).
- **Skalowanie.** Przy każdym kroku porównujemy położenia widocznych etykiet z innymi prostokątami. Koszt rośnie w przybliżeniu kwadratowo z liczbą widocznych postaci. Przed zwiększeniem obsady trzeba pomierzyć tłok, nawigację i rozmowy w parach. Obecny `AIProvider` dopuszcza obietnicę, ale UI używa odpowiedzi synchronicznie podczas renderowania. [Analiza i granice zmian](NPC_SYSTEM.md).

## Weryfikacja lokalna

Na Windows powtórzono kontrolę typów, lint, testy jednostkowe, build produkcyjny i testy na podglądzie Playwright. Wersja wyjściowa 0.1.0 przeszła 33 testy jednostkowe i 6 scenariuszy przeglądarkowych. Poniżej wyniki dla 0.1.1.

| Sprawdzenie | Wynik |
| --- | --- |
| npm 11.6.2 | `npm ls --depth=0` bez błędów. `npm audit` zwrócił 0 znanych podatności. Nie wykonywano automatycznych napraw. |
| Node 25.2.1, Chrome 158.0.8127.109 | Prettier, TypeScript, ESLint i build bez błędów. Vitest 48/48 w sześciu plikach. Playwright 10/10. Brak błędów konsoli aplikacji i wyjątków strony w scenariuszach. |
| Próba zgodności z [CI](../.github/workflows/ci.yml) na Windows | Oddzielna instalacja `npm ci --ignore-scripts --no-audit --no-fund --prefer-offline`, Node 24.24.0, Playwright 1.66.0, Chromium 1259. Typecheck, lint, 48/48 Vitest i build przeszły. Jeden proces Playwright z `--forbid-only` ukończył 10/10 w 41,3 s. Workflow na Ubuntu w GitHub Actions nie był uruchamiany. |
| Próby dodatkowe | Sprawdzono w przeglądarce wersję i wejście na jedną mapę w trybie dev na 5173 i w podglądzie na 4174. Oba adresy lokalne. Port 4173 służy wyłącznie testom E2E. |

Nowe przypadki obejmują mijanie przy różnych częstotliwościach aktualizacji, etykiety, długie imię, dotyk i obrót w trakcie rozmowy, symulowane zdarzenie utraty fokusu, obsługę quizu klawiaturą i zgodność zapisu. W trakcie kontroli Vitest wykrył również pliki z tymczasowej kopii CI. Kopię usunięto i powtórzono pomiar. Wyniki w tabeli dotyczą pojedynczego zestawu.

## Porównanie obrazu

Zachowano logo, krajobraz, stylistykę kart i czytelną różnicę między podpisem gracza a znacznikiem NPC. W ocenionych kadrach nie widać regresji. Przy 844 × 390 widać cały formularz. Przy 568 × 320 oba husky mają odrębne sylwetki, podpis Kenza nie zakrywa gracza, a podpis Mochiego mieści się w oknie.

| Kadr | 0.1.0 | 0.1.1 |
| --- | --- | --- |
| Start na komputerze | [Przed](screenshots/1366home.jpg) | [Po](screenshots/v0.1.1/1366home.jpg) |
| Start w pionie | [Przed](screenshots/390home.jpg) | [Po](screenshots/v0.1.1/390home.jpg) |
| Wybór w poziomie | [Przed](screenshots/v0.1.1/before-844chooser.jpg) | [Po](screenshots/v0.1.1/844chooser.jpg) |
| Husky i Kenzo | [Przed](screenshots/v0.1.1/before-568near.jpg) | [Po](screenshots/v0.1.1/568near.jpg) |
| AstroQuiz | [Przed](screenshots/390astro.jpg) | [Po](screenshots/v0.1.1/390astro.jpg) |

Zrzuty z buildu w Chrome. Rozmiary podano w pikselach CSS. Widoki telefonów są emulowane.

| Rozmiar | Start | Rasa | Mapa | Dialog | Podpisy |
| --- | --- | --- | --- | --- | --- |
| 1366 × 768 | [Menu](screenshots/v0.1.1/1366home.jpg) | [Wybór](screenshots/v0.1.1/1366chooser.jpg) | [Plac](screenshots/v0.1.1/1366world.jpg) | [Rozmowa](screenshots/v0.1.1/1366dialog.jpg) | [Zbliżenie](screenshots/v0.1.1/1366near.jpg) |
| 390 × 844 | [Menu](screenshots/v0.1.1/390home.jpg) | [Wybór](screenshots/v0.1.1/390chooser.jpg) | [Plac](screenshots/v0.1.1/390world.jpg) | [Rozmowa](screenshots/v0.1.1/390dialog.jpg) | [Zbliżenie](screenshots/v0.1.1/390near.jpg) |
| 844 × 390 | [Menu](screenshots/v0.1.1/844home.jpg) | [Wybór](screenshots/v0.1.1/844chooser.jpg) | [Plac](screenshots/v0.1.1/844world.jpg) | [Rozmowa](screenshots/v0.1.1/844dialog.jpg) | [Zbliżenie](screenshots/v0.1.1/844near.jpg) |
| 320 × 568 | [Menu](screenshots/v0.1.1/320home.jpg) | [Wybór](screenshots/v0.1.1/320chooser.jpg) | [Plac](screenshots/v0.1.1/320world.jpg) | [Rozmowa](screenshots/v0.1.1/320dialog.jpg) | [Zbliżenie](screenshots/v0.1.1/320near.jpg) |
| 568 × 320 | [Menu](screenshots/v0.1.1/568home.jpg) | [Wybór](screenshots/v0.1.1/568chooser.jpg) | [Plac](screenshots/v0.1.1/568world.jpg) | [Rozmowa](screenshots/v0.1.1/568dialog.jpg) | [Zbliżenie](screenshots/v0.1.1/568near.jpg) |

## Pomiar wydajności

Podgląd produkcyjny na 127.0.0.1, Windows, Ryzen 5 7235HS, Chrome headless, DPR 1, nowy kontekst na widok, bez ograniczeń CPU i łącza. Jedna próbka na widok po ostatniej zmianie. Przez 3 s ruchu klawiszem D liczono wywołania `drawImage` dla mapy i odstępy `requestAnimationFrame`. Czas wejścia liczony od kliknięcia do pojawienia się przycisku „Poznaj Kenza”. Transfer obejmuje zasoby według Resource Timing bez głównego dokumentu. Podczas tych prób nie zaobserwowano żądań HTTP(S) poza lokalny serwer gry.

| Widok | Rysowanie mapy/s | Odstęp rAF p95 | Wejście | Transfer menu / łącznie |
| --- | --- | --- | --- | --- |
| 1366 × 768 | 142,2 | 7,1 ms | 0,95 s | 0,89 / 2,28 MB |
| 390 × 844 | 144,2 | 7,1 ms | 0,98 s | 0,83 / 2,22 MB |

Poprzednie p95 wynosiły 7,1 i 7,0 ms. Transfer wzrósł o ok. 40–50 kB, w tym 42 564 bajty grafiki Kenza. To krótka próba na jednym komputerze. Nie określa płynności gry na telefonie. Vite ostrzega o rozmiarze osobno ładowanego modułu Town z Phaserem (1567,91 kB, gzip 421,45 kB). Główny JS ma 246,26 kB, gzip 79,98 kB. W terminalu Playwright zgłaszał również konflikt NO_COLOR i FORCE_COLOR.

## Do sprawdzenia i decyzje

Najbliższy krok to [spacer na fizycznym telefonie](PHONE_TEST.md) z oceną klawiatury ekranowej, obrotu i dotyku. Nie testowano urządzenia fizycznego, Safari, Firefoksa, czytnika ekranu, dźwięku ze słuchu ani wielogodzinnej sesji. Na ciasnych przejściach psy mogą się chwilowo przenikać. Przy dużym zagęszczeniu podpisy mogą się stykać. Obecna symulacja nie rozwiązuje wzajemnego omijania się par NPC.

Błażej decyduje o rozpoczęciu [Sprintu 03 z kryteriami odbioru i gotowym promptem](LIVING_WORLD.md). Osobnej zgody wymagają udostępnienie gry w sieci, czynności Git zmieniające historię lub gałąź, publikacja i ewentualne integracje. Propozycja v0.2.0 pozostaje lokalna i oskryptowana.

---

# Archiwum · PawTown 0.1.0 · 17 grudnia 2026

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
