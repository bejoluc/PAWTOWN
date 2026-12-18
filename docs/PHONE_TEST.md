# Test v0.1.1 na telefonie

## Android i Chrome przez USB

Serwer na komputerze nasłuchuje wyłącznie na 127.0.0.1. Użyj własnego telefonu, zaufanego komputera i kabla USB do transmisji danych. Przekierowanie w Chrome działa po kablu, bez udostępniania gry przez Wi-Fi. Testuj w zwykłej karcie. Telefon ma odrębną pamięć profilu.

1. W PowerShellu na komputerze wykonaj poniższe polecenia. Pozostaw okno otwarte. Używamy buildu gry, bez serwera deweloperskiego i bez kolizji z portem 4173 testów Playwright.

   ```powershell
   Set-Location -LiteralPath 'X:\PAWTOWN'
   npm.cmd run build
   npm.cmd run preview -- --port 4174 --strictPort
   ```

2. Otwórz na komputerze [http://127.0.0.1:4174/](http://127.0.0.1:4174/). Sprawdź napis **v0.1.1** na dole ekranu. Nie uruchamiaj wersji sieciowej ani tunelu publicznego.
3. Na Androidzie otwórz **Ustawienia → Informacje o telefonie → Numer kompilacji** i dotknij numeru siedem razy, jeśli opcje programisty nie są widoczne. Na niektórych urządzeniach numer jest w informacjach o oprogramowaniu. W **Opcjach programisty** włącz **Debugowanie USB**. Zapamiętaj poprzednie ustawienia.
4. Odblokuj telefon, otwórz na nim Chrome i podłącz kabel. Na komputerze w Chrome wpisz `chrome://inspect/#devices`. Zaznacz **Discover USB devices**. Potwierdź debugowanie na telefonie tylko dla swojego komputera. Sprawdź, czy pojawiła się nazwa telefonu. Jeśli nie, sprawdź kabel i tryb przesyłania danych.
5. Na komputerze kliknij **Port forwarding…**. Dodaj wiersz z **4174** po lewej i **127.0.0.1:4174** po prawej. Włącz **Enable port forwarding** i kliknij **Done**. Nie modyfikuj istniejących reguł. Sprawdź sygnalizator przy urządzeniu.
6. W Chrome **na telefonie** wpisz `http://localhost:4174/`. Powinien pojawić się ekran z Kenzem i numerem v0.1.1. Jeśli strona jest niedostępna, sprawdź krok 2 i czy w obu polach reguły jest port 4174. Zachowaj dokładnie ten sam adres przy powrocie do zapisu.

Źródła konfiguracji to [instrukcja debugowania Chrome](https://developer.chrome.com/docs/devtools/remote-debugging) i [przekierowanie portu po USB, wariant 2](https://developer.chrome.com/docs/devtools/remote-debugging/local-server).

## Scenariusz odbioru

| Czynność | Oczekiwane zachowanie |
| --- | --- |
| Zacznij w pionie. Wejdź w „Jak grać?”, zamknij, obróć telefon poziomo i wybierz „Zagraj”. | Logo, oczy Kenza, główne przyciski i ustawienia pozostają widoczne. Na niskim ekranie okno da się przewijać. |
| Wybierz Husky. Wpisz 14 liter W i schowaj klawiaturę. Wejdź do gry. | Pole i przycisk są osiągalne. Pseudonim może być skrócony na mapie. W profilu widać pełną nazwę. |
| Dotknij trzech punktów, w tym stawu. Zmień aplikację podczas ruchu i wróć. | Gracz zmienia cel i nie chodzi po wodzie. Po utracie fokusu stara trasa nie wznawia się samoczynnie. |
| Dotknij sylwetki Kenza. Obróć telefon podczas rozmowy. Zamknij rozmowę i dotknij podpisu NPC. | Obie metody prowadzą do rozmowy, a Kenzo ma dużą złotą zawieszkę Saturna. Własny husky ma gwiazdkę. Przyciski działają po obrocie. |
| Rozegraj AstroQuiz. Poprawne odpowiedzi to Mars, Jowisz, Saturn, Uran, Wenus i Tytan. Wybierz „Zobacz wynik”. | Przy pierwszym wyniku od 4/6 pojawia się 20 monet. Po odświeżeniu i kolejnej wygranej saldo nadal wynosi 20. |
| Odwiedź pozostałych NPC z profilu. W ustawieniach ogranicz animacje, wyłącz dźwięk i wróć do menu. Wybierz „Kontynuuj”. | Jedna mapa, jedna reakcja na dotknięcie, zachowane preferencje, rekord i spotkania. |

Jeśli masz już własny zapis, nie usuwaj go do testów. Wybierz profil testowy w osobnej przeglądarce lub porcie. Zapisz model telefonu, wersję systemu i Chrome, orientację oraz dokładny krok. Nie udostępniaj identyfikatora urządzenia, danych konta ani powiadomień na zrzutach.

## Zakończenie

Usuń wyłącznie dodany wiersz w **Port forwarding…**. Przywróć ustawienia przekierowania i debugowania USB sprzed testu. Odłącz telefon. W oknie podglądu wciśnij Ctrl+C. Zapis pozostaje na telefonie dla tego adresu.

## iPhone

Przekierowanie Androida przez Chrome nie obejmuje iOS. Wariant przez prywatną sieć lokalną wymaga osobnej zgody Błażeja. Tego wariantu nie uruchamiano. Po świadomej decyzji właściciela, tylko w zaufanej sieci domowej, można użyć następującego testu.

1. Podłącz iPhone i PC do tej samej prywatnej sieci. W PowerShellu sprawdź poleceniem `ipconfig` adres IPv4 aktywnej karty Wi-Fi. Nie używaj adresu bramy, VPN ani karty wirtualnej.
2. W katalogu projektu wykonaj `npm.cmd run build`. Aby udostępnić wyłącznie jego podgląd, podstaw **rzeczywisty prywatny adres karty** zamiast przykładowego w poleceniu `.\node_modules\.bin\vite.cmd preview --host 192.168.1.25 --port 4174 --strictPort`. Inne urządzenia w tej sieci mogą zobaczyć grę do chwili zatrzymania podglądu.
3. W Safari wpisz adres z terminala, w tym przykładzie `http://192.168.1.25:4174/`. Wykonaj tabelę testów. Jeśli połączenie blokuje zapora, nie wyłączaj jej. Nie przekierowuj portu na routerze.
4. Od razu po teście zatrzymaj podgląd przez Ctrl+C. Sprawdź, że ponowne wczytanie strony na telefonie nie działa.
