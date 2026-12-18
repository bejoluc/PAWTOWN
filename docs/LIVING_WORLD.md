# Living World · archiwalna propozycja po Sprincie 02

**Materiał historyczny.** Błażej zatwierdził inny zakres Sprintu 03. Wersja 0.2.0 rozwija trzech NPC i dwie nowe mapy wnętrz. Aktualny stan opisują [raport](PROGRESS.md), [system NPC](NPC_SYSTEM.md) i [plan](ROADMAP.md). Poniższe kryteria i prompt dotyczą wcześniejszego pomysłu.

Celem jest jeden spacer, podczas którego gracz zauważa zmiany w miasteczku, czyta rozmowę mieszkańców i rozwiązuje zagadkę Kenza. Całość ma działać lokalnie, bez modelu i kluczy API.

## Mieszkańcy i spotkania

| NPC | Sposób reagowania | Rano | Po południu | Wieczorem |
| --- | --- | --- | --- | --- |
| Kenzo | Ciekawski astronom. Z prostej wskazówki robi kosmiczną dygresję. | Kawiarnia | Plac | Obserwatorium |
| Biscuit | Gościnny piekarz. Opowiada przez smaki i zapachy. | Kawiarnia | Plac | Kawiarnia |
| Mochi | Małomówny obserwator. Żartuje z nadmiaru hałasu. | Ławka | Park | Staw |
| Loki | Impulsywny husky. Zamiast czekać, proponuje wyścig. | Park | Park | Plac |
| Pixel | Precyzyjny border collie. Układa obserwacje w logiczne ciągi. | Plac | Ławka | Obserwatorium |
| Luna | Spokojna artystka. Dostrzega kolory i rytm otoczenia. | Staw | Plac | Staw |

Każda strefa ma kilka odrębnych, osiągalnych punktów postoju. Rano Biscuit pyta Kenza o zaginione ciastko. Po południu Loki proponuje Mochiemu bieg, który Mochi chce sędziować z ławki. Wieczorem Luna i Mochi porównują gwiazdy z odbiciami na wodzie. Każda para wymienia dwie podpisane kwestie, najwyżej raz na cykl. Pomiń scenkę, jeśli para nie zdąży się spotkać. Gracz może w każdej chwili przerwać ją własną rozmową.

## Kolejność wdrożenia

1. **Ruch i czas.** Rozszerzyć [rejestr NPC](../src/world/map.ts) i tworzyć aktorów z definicji zawierających prędkość, postoje i plan dnia. Użyć istniejącej nawigacji. Zegar liczy aktywny czas symulacji, po 60 s na porę. Pauza, ukryta karta i otwarty dialog zatrzymują zegar. Powrót do menu kończy cykl. Pory wpływają na zachowanie, bez wymogu trzech wersji grafiki.
2. **Zachowanie i zdarzenia.** Zostawić płynny ruch w `World.update`. Decyzje podejmować co 250 ms czasu gry lub po zmianie celu. Priorytet ma podejście gracza, potem spotkanie w parze, następnie plan dnia. Po przerwaniu wrócić do bieżącej pory. Użyć stanów `idle`, `walking`, `waitingForPlayer`, `talking`. Szukać drogi tylko po zmianie celu. Niedostępny punkt ominąć.
3. **Przepływ danych.** Na końcu kroku odebrać krótką listę typowanych zdarzeń, np. `PhaseChanged`, `PlayerArrived`, `PairLine`. Zastąpić w ten sposób pojedynczy wynik `NpcId | null`, bo w jednej klatce może zajść kilka zdarzeń. Przekazywać jedynie identyfikatory i klucze kwestii. Opróżniać listę po każdym kroku. React pokazuje najwyżej jedną kwestię pary naraz, z nazwą i znacznikiem NPC. Nie zasłaniać nią przycisków ani nie przejmować fokusu.
4. **Czat z NPC.** Zachować przyciski i dodać w rozmowie pole „Napisz do NPC” z informacją o odpowiedziach oskryptowanych. Po normalizacji spacji i wielkości liter lokalny słownik mapuje polskie wypowiedzi na `hello`, `story`, `tip` lub `unknown`. Dla nieznanych tematów zaproponować dwa przyciski wybranego psa. Każdy ma własne kwestie i wariant na powrót. Do `ScriptedDialogProvider` trafia wybrana intencja. Puste wpisy odrzucać, pozostałe ograniczyć do 160 znaków i jednego wysłania na sekundę. Enter wysyła po zakończeniu kompozycji tekstu. WASD i E w polu nie sterują postacią.
5. **Pamięć.** Rozszerzyć bieżący zapis o opcjonalne pola ostatniego wybranego tematu na NPC i etapu zadania. Przy braku pól domyślnie przyjąć pustą pamięć oraz etap początkowy. Walidować identyfikatory i dozwolone wartości. Zachować rasę, pseudonim, `met` i rekord. Ostatnie sześć wiadomości przechowywać w RAM do zamknięcia rozmowy. Nie zapisywać ich w logach ani profilu. „Wyczyść pamięć NPC” usuwa `met` i tematy, bez utraty zadania lub rekordu. Przy ponownej wizycie mieszkaniec może nawiązać do własnego ostatniego tematu. Wyłącznie Kenzo dostaje dodatkowo informację o zdobyciu nagrody AstroQuizu. [Granice zaufania do zapisu](SECURITY.md).

## Zadanie „Siódma gwiazda”

W [witrynie kawiarni](../src/plaza.ts) już dziś brakuje jednego gwiezdnego ciastka. Kenzo prosi gracza o pomoc w odtworzeniu Wielkiego Wozu. Niezależnie od pory można wykonać trzy kroki.

| Aktualny etap | Akcja gracza | Nowy etap |
| --- | --- | --- |
| `available` | Przyjąć zadanie w rozmowie z Kenzem | `findBiscuit` |
| `findBiscuit` | Zapytać Biscuita o okruszki i dostać szkic układu ciastek na serwetce | `returnToKenzo` |
| `returnToKenzo` | Pokazać Kenzowi szkic i dowiedzieć się, kto zjadł dyszel | `complete` |

Osobny reduktor sprawdza etap i aktywnego rozmówcę po każdym wyborze przycisku. Pozostałe kombinacje pozostawiają stan bez zmian. Zapisać etap po przejściu. Finał odblokowuje wpis w profilu wyliczany z `complete`. Saldo nadal wynika wyłącznie z AstroQuizu. Tekst czatu, scenka w tle i odpowiedź modelu nigdy nie są komendą zadania.

## Kryteria odbioru v0.2.0

- **Vitest.** Z zasymulowanym zegarem przejść dwa pełne cykle. Każdy z sześciu NPC odwiedza swoje strefy, pozostaje w przechodzalnym obszarze i odpowiada na podejście. Bez ingerencji gracza każda para rozmawia raz na cykl. Sprawdzić również przerwanie scenki, niedostępny punkt, pauzę i brak zaległych zdarzeń.
- **Tłok.** Sprawdzić mijanie się mieszkańców na wspólnej trasie i podejście gracza do rozmawiającej pary. Postoje są rozłączne, wszystkie trzy podpisy czytelne i każda postać może ruszyć dalej.
- **Dialogi i zapis.** Przetestować cztery intencje u każdego mieszkańca, granice 160/161 znaków, próbę wstrzyknięcia HTML i polecenie zmiany salda. Nic nie wykonuje się jako kod. Odczytać profil 0.1.x, sprawdzić wznowienie każdego etapu i odrzucenie powtórzonych akcji. Po wyczyszczeniu pamięci i odświeżeniu nie ma śladów spotkań ani treści czatu. Rekord i postęp fabuły pozostają.
- **Playwright.** Odwiedzić wszystkich sześciu NPC. Przejść zadanie klawiaturą i dotykiem, raz z czatem, raz samymi przyciskami. Po przeładowaniu zobaczyć jeden wpis i niezmienione saldo. Potwierdzić brak żądań poza lokalny serwer gry, błędów konsoli i blokowania sterowania po zamknięciu rozmowy.
- **QA.** Powtórzyć testy z [README](../README.md), porównać ujęcia przy spotkaniu pary na komputerze i w obu orientacjach telefonu. Zmierzyć odstępy między klatkami i liczbę wywołań nawigacji w tej samej scenie co w v0.1.1. Podać sprzęt, czas próby i rodzaj emulacji.

## Opcjonalny model lokalny po osobnej zgodzie

Po ocenie czatu można przetestować lokalnego dostawcę wyłącznie do wariantów wypowiedzi. Włączyć go świadomie, z domyślnym powrotem do skryptu. Przekazywać identyfikator roli, intencję i zatwierdzone fakty. Pominąć pseudonim, wpis gracza, historię, pełny profil i cudze rozmowy. Oddzielić instrukcje od danych. Wynik traktować jako niezaufany tekst bez HTML i narzędzi. Uprawnienia i walidacja wyników gry pozostają poza modelem zgodnie z [zaleceniami OWASP dotyczącymi prompt injection](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).

Użyć asynchronicznego adaptera wywoływanego po wysłaniu wiadomości. Wstępny budżet to jedno żądanie naraz, do sześciu na minutę, limit 3 s i 80 tokenów wyjściowych, bez ponowień i bez płatnych wywołań. Przy błędzie, limicie lub niepoprawnej odpowiedzi pokazać skrypt. Przy zamknięciu anulować żądanie i odrzucić spóźniony wynik. Przed włączeniem sprawdzić te przypadki na kontrolowanym dostawcy testowym.

## Archiwalny prompt z pierwotnej propozycji

> Przeczytaj AGENTS.md, docs/PROGRESS.md, docs/NPC_SYSTEM.md i docs/LIVING_WORLD.md. Wdróż lokalny Sprint 03 v0.2.0 na jednej mapie. Zacznij od sześciu jawnie oznaczonych NPC, trzech pór i rozmów w parach. Dodaj oskryptowany czat, usuwalną pamięć oraz zadanie „Siódma gwiazda”. Zachowaj profile 0.1.x i nagrodę AstroQuizu. Sprawdź kryteria odbioru, zrzuty, wydajność i zaktualizuj dokumentację. Bez LLM, usług zewnętrznych, multiplayera, udostępniania serwera w sieci, publikacji, płatności, zmian gałęzi, commitów ani pushy.
