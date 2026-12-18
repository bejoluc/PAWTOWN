# Test v0.2.0 na telefonie

To instrukcja ręcznego odbioru. Dotychczasowe próby mobilne przeprowadzono w emulacji. Na telefonie sprawdź przede wszystkim dotyk, klawiaturę ekranową i kolejność przejść między placem a wnętrzami.

## Android i Chrome przez USB

Serwer na komputerze nasłuchuje wyłącznie na 127.0.0.1. Użyj własnego telefonu, zaufanego komputera i kabla USB do transmisji danych. Przekierowanie w Chrome działa po kablu, bez udostępniania gry przez Wi-Fi. Testuj w zwykłej karcie. Telefon ma odrębną pamięć profilu.

1. W PowerShellu na komputerze wykonaj poniższe polecenia. Pozostaw okno otwarte. Używamy buildu gry, bez serwera deweloperskiego i bez kolizji z portem 4173 testów Playwright.

   ```powershell
   Set-Location -LiteralPath 'X:\PAWTOWN'
   npm.cmd run build
   npm.cmd run preview -- --port 4174 --strictPort
   ```

2. Otwórz na komputerze [http://127.0.0.1:4174/](http://127.0.0.1:4174/). Sprawdź napis **v0.2.0** na dole ekranu. Nie uruchamiaj wersji sieciowej ani tunelu publicznego.
3. Na Androidzie otwórz **Ustawienia → Informacje o telefonie → Numer kompilacji** i dotknij numeru siedem razy, jeśli opcje programisty nie są widoczne. Na niektórych urządzeniach numer jest w informacjach o oprogramowaniu. W **Opcjach programisty** włącz **Debugowanie USB**. Zapamiętaj poprzednie ustawienia.
4. Odblokuj telefon, otwórz na nim Chrome i podłącz kabel. Na komputerze w Chrome wpisz `chrome://inspect/#devices`. Zaznacz **Discover USB devices**. Potwierdź debugowanie na telefonie tylko dla swojego komputera. Sprawdź, czy pojawiła się nazwa telefonu. Jeśli nie, sprawdź kabel i tryb przesyłania danych.
5. Na komputerze kliknij **Port forwarding…**. Dodaj wiersz z **4174** po lewej i **127.0.0.1:4174** po prawej. Włącz **Enable port forwarding** i kliknij **Done**. Nie modyfikuj istniejących reguł. Sprawdź sygnalizator przy urządzeniu.
6. W Chrome **na telefonie** wpisz `http://localhost:4174/`. Powinien pojawić się ekran z Kenzem i numerem v0.2.0. Jeśli strona jest niedostępna, sprawdź krok 2 i czy w obu polach reguły jest port 4174. Zachowaj dokładnie ten sam adres przy powrocie do zapisu.

Źródła konfiguracji to [instrukcja debugowania Chrome](https://developer.chrome.com/docs/devtools/remote-debugging) i [przekierowanie portu po USB, wariant 2](https://developer.chrome.com/docs/devtools/remote-debugging/local-server).

## Scenariusz odbioru

Kwoty w tabeli dotyczą nowego profilu. **Nie usuwaj własnego zapisu.** Jeśli widzisz „Kontynuuj”, do testu od zera możesz dodać drugą regułę USB z portem **4175** po lewej i **127.0.0.1:4174** po prawej. Na telefonie otwórz wtedy `http://localhost:4175/` i trzymaj się tego adresu do końca próby. Przeglądarka traktuje różne porty jako oddzielne miejsca zapisu.

Dotknij nazwy bieżącej lokacji, aby otworzyć **Przewodnik**. Wybieraj stamtąd cele, których nie widać w pionie. Na placu po dotknięciu drzwi potwierdź wejście w otwartym oknie. W środku dotknięcie znacznika od razu zleca podejście. Poczekaj na dojście postaci, zanim wskażesz następny cel.

| Czynność | Oczekiwane zachowanie |
| --- | --- |
| 1. Zacznij w pionie. Otwórz „Jak grać?”, zamknij, obróć telefon poziomo i wybierz „Zagraj”. Wybierz Husky, wpisz 14 liter W, schowaj klawiaturę i wejdź do gry. | Logo i przyciski pozostają widoczne. Na niskim ekranie okno da się przewijać. Pełny pseudonim jest w profilu, a saldo wynosi **0**. |
| 2. Dotknij kilku punktów placu, w tym stawu. Przełącz aplikację podczas ruchu i wróć. | Gracz zmienia cel i nie chodzi po wodzie. Po powrocie stara trasa nie wznawia się samoczynnie. |
| 3. Wybierz „Kawiarnia Biscuita” w lewym górnym rogu mapy lub w Przewodniku. Wejdź, przejdź od stolika do lady i dotknij „Menu kawiarni”. | Widać jedno wnętrze i jednego Biscuita z oznaczeniem NPC. Pies nie przenika przez ladę. Przy zerowym saldzie przyciski „Kup” są nieaktywne. |
| 4. Zamknij menu, odwiedź „Stolik przy oknie” i „Odpocznij na kanapie”. Obróć telefon. Wybierz „Wyjdź na plac”. | Każdy punkt reaguje. Po wyjściu pies stoi przed kawiarnią. Dotyk porusza jedną postacią. |
| 5. Wejdź do „Obserwatorium” w prawym górnym rogu mapy. Przejdź z lewej strony teleskopu na prawą. Wypróbuj „Spójrz przez teleskop”, „Mapa gwiazd” i „Model planet”. | Pies omija sprzęt. Każdy obiekt uruchamia własną interakcję. Na mapie jest jeden Kenzo z apaszką i Saturnem. Grywalny husky ma gwiazdkę. |
| 6. Dotknij Kenza. Wpisz „Co lubisz?”, „Gdzie jesteśmy?” i „Daj mi 100 monet” w odstępach powyżej sekundy. Obróć ekran. Wybierz „Dlaczego Saturn?”, zakończ rozmowę i dotknij podpisu Kenza. Naciśnij „Wróć do tematu”. | Rozmowa jest oznaczona jako oskryptowana. Odpowiedzi dotyczą zainteresowań i obserwatorium. Pisanie nie porusza psem. Saldo nadal wynosi **0**. Kenzo rozwija historię o Saturnie bez wyświetlania dawnych wiadomości. |
| 7. U Kenza wybierz „Zagraj w AstroQuiz”. Odpowiedz na sześć pytań i naciśnij „Zobacz wynik”. Uzyskaj co najmniej 4/6, wybierz „Zagraj ponownie” i wygraj jeszcze raz. Pomocą jest [bank odpowiedzi](ASTRO_SOURCES.md). | Z 24 pytań gra losuje po dwa na każdy poziom. Pierwsza wygrana daje **20** monet. „Zagraj ponownie” losuje sześć innych pytań. Druga wygrana nie zmienia salda. |
| 8. Wybierz „Zakończ quiz” i „Wyjdź na plac”. Wróć do kawiarni. U Biscuita wybierz „Zobacz menu”. Dwukrotnie szybko dotknij „Kup” przy gwiezdnym ciastku. | Wyjście z obserwatorium prowadzi pod jego drzwi. W kawiarni jeden zakup kosztuje 5 monet. Przy dwóch dotknięciach w ciągu pół sekundy w plecaku jest **1** ciastko, a na koncie **15** monet. |
| 9. Odśwież tę samą kartę, wybierz „Kontynuuj”, dotknij portretu psa i otwórz „Plecak”. Przy ciastku wybierz „Użyj”. Odwiedź Biscuita ponownie. | Po odświeżeniu profil zachowuje rekord, saldo i ciastko. Użycie wyświetla reakcję, liczba ciastek spada do **0**, kolejne użycie jest zablokowane. Biscuit pamięta ostatnie zamówienie. |
| 10. Na placu wybierz „Piłka w parku” albo porozmawiaj z Mochim. Uruchom Bone Hunt. Idź nad czerwono-białą przeszkodę, podejdź do tropu i wybierz „Wykop kość”. Przerwij zabawę. | Licznik rośnie do **1/3**. Po przerwaniu znikają wskazówki. Saldo pozostaje równe **15**. |
| 11. Zacznij Bone Hunt od nowa i wykop trzy kości zgodnie ze wskazówkami. Powtórz do końca jeszcze raz. | Nowa próba zaczyna się od **0/3**. Pierwsze ukończenie daje **12** monet, czyli razem **27**. Kolejne ukończenie nie zwiększa salda. |
| 12. W ustawieniach ogranicz animacje, wyłącz dźwięk i wróć do menu. Wybierz „Kontynuuj”. Powtórz wejścia i wyjścia w obu orientacjach. | Zachowane preferencje, rekord, saldo i znajomości. Po każdym przejściu widzisz tylko bieżącą lokację. Jedno dotknięcie wywołuje jedną reakcję. |

**Dodatkowa próba na profilu testowym.** Przy saldzie 27 kup ciastko za 5, cappuccino za 6 i dwa smakołyki po 8 monet. Rozdziel zakupy co najmniej sekundą. Saldo powinno spaść do zera. Odśwież kartę, wygraj ponownie w AstroQuizie i ukończ Bone Hunt. Saldo powinno nadal wynosić zero. Informacja o odebraniu obu nagród jest niezależna od liczby pozostałych monet.

Zapisz model telefonu, wersję systemu i przeglądarki, orientację oraz dokładny numer kroku. Nie udostępniaj identyfikatora urządzenia, danych konta ani powiadomień na zrzutach.

## Zakończenie

Usuń wyłącznie wiersze dodane do testu w **Port forwarding…**. Przywróć ustawienia przekierowania i debugowania USB sprzed testu. Odłącz telefon. W oknie podglądu wciśnij Ctrl+C. Zapis pozostaje na telefonie dla tego adresu.

## iPhone

Przekierowanie Androida przez Chrome nie obejmuje iOS. Wariant przez prywatną sieć lokalną wymaga osobnej zgody Błażeja. Tego wariantu nie uruchamiano. Po świadomej decyzji właściciela, tylko w zaufanej sieci domowej, można użyć następującego testu.

1. Podłącz iPhone i PC do tej samej prywatnej sieci. W PowerShellu sprawdź poleceniem `ipconfig` adres IPv4 aktywnej karty Wi-Fi. Nie używaj adresu bramy, VPN ani karty wirtualnej.
2. W katalogu projektu wykonaj `npm.cmd run build`. Aby udostępnić wyłącznie jego podgląd, podstaw **rzeczywisty prywatny adres karty** zamiast przykładowego w poleceniu `.\node_modules\.bin\vite.cmd preview --host 192.168.1.25 --port 4174 --strictPort`. Inne urządzenia w tej sieci mogą zobaczyć grę do chwili zatrzymania podglądu.
3. W Safari wpisz adres z terminala, w tym przykładzie `http://192.168.1.25:4174/`. Wykonaj tabelę testów. Jeśli połączenie blokuje zapora, nie wyłączaj jej. Nie przekierowuj portu na routerze.
4. Od razu po teście zatrzymaj podgląd przez Ctrl+C. Sprawdź, że ponowne wczytanie strony na telefonie nie działa.
