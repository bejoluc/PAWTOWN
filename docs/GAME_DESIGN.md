# PawTown

*Every dog is its own universe.*

PawTown to spokojna gra przeglądarkowa dla dorosłych (18+). W lokalnej wersji solo v0.2.0 gracz wybiera psią postać, odkrywa plac i dwa wnętrza oraz nawiązuje znajomości z trzema mieszkańcami oznaczonymi jako NPC. Wszystkie aktywności są dobrowolne.

## Pierwszy spacer

1. **Wybierz psa.** Quiz zawiera 12 lekkich pytań po cztery odpowiedzi. Każda odpowiedź daje głos jednej rasie. Przy remisie decyduje ostatni głos oddany na jednego z liderów. Wynik jest zabawą. Można pominąć quiz, wybrać dowolną z [ośmiu ras](../src/breeds.ts) i podać pseudonim.
2. **Ruszaj z placu.** Kliknij lub dotknij celu. Możesz też chodzić klawiszami WASD i strzałkami. Własny ruch zmienia trasę. Podejdź do drzwi, mieszkańca lub przedmiotu i użyj E albo przycisku na dole ekranu. Esc zamyka okno.
3. **Otwórz przewodnik.** Naciśnij nazwę bieżącej lokacji i wybierz cel. Pies podejdzie do niego, a przy drzwiach przejdzie na drugą mapę. W obu wnętrzach można swobodnie chodzić. Wyjście na dole lub „Wyjdź na plac” w przewodniku prowadzi pod właściwy budynek.
4. **Odwiedź mieszkańca.** Dotknij psa lub jego podpisu. Jeśli jest poza kadrem, wybierz go w „Mój profil” pod portretem swojej postaci. Zobaczysz tam również bieżącą lokację mieszkańca, jego zajęcie i poziom znajomości.

## Miejsca i aktywności

| Miejsce | Co można zrobić |
| --- | --- |
| [Plac PawTown](../src/plaza.ts) | Odszukaj kawiarnię po lewej i obserwatorium po prawej stronie górnej części placu. Na dole po lewej znajdziesz park z piłką, a po prawej staw. |
| Kawiarnia Biscuita | Wybierz „Menu kawiarni” przy ladzie lub poproś gospodarza o menu. Kup przysmak, odpocznij na kanapie albo odwróć serwetkę przy stoliku. Zapamiętaj układ kropek. |
| Obserwatorium Kenza | Spójrz przez teleskop, obróć model planet i połącz gwiazdy na mapie. Porównaj rysunek z serwetką. Każda z tych atrakcji pozwala też rozpocząć AstroQuiz. |

**AstroQuiz.** Kenzo losuje z [banku 24 pytań](ASTRO_SOURCES.md) po dwa pytania na każdym z trzech poziomów trudności. Każda poprawna odpowiedź daje punkt. Po ostatnim pytaniu wybierz „Zobacz wynik”. Pierwszy wynik co najmniej 4/6 daje 20 monet. „Zagraj ponownie” losuje zestaw bez pytań z poprzedniej rundy. Kolejne próby pozwalają poprawić rekord.

**Bone Hunt.** Zacznij u Mochiego, przy piłce lub z przewodnika na placu. W parku odszukaj kolejno trzy kości. Czytaj wskazówki obok licznika. Gdy pojawi się ikona kości, dotknij jej lub podejdź bliżej i naciśnij E. Pierwsze ukończenie daje 12 monet. Wybierz licznik, aby przerwać lub kontynuować poszukiwania. Możesz zacząć od nowa bez opłaty. Przy piłce dostępna jest też krótka zabawa w kopanie.

**Zakupy i plecak.** Licznik monet otwiera plecak w każdej lokacji. Wybierz „Użyj”, by zużyć jedną sztukę i zobaczyć reakcję. Biscuit pamięta ostatnie zamówienie. [Katalog i zasady nagród](ECONOMY.md) przewidują łącznie 32 monety na profil. Wydanie monet nie odnawia nagród. Jedzenie nie wpływa na dalszy dostęp do gry.

## Mieszkańcy i zapis

[Dzień w miasteczku](../src/walk.ts) składa się z poranka, popołudnia i wieczoru. Każda pora trwa około minuty aktywnego spaceru. Otwarcie okna wstrzymuje symulację. Mieszkańcy zmieniają zajęcia i witają gracza. Popołudniami Biscuit dogląda kawiarni, wieczorami Kenzo ustawia teleskop, a Mochi zmienia trasę w parku. Gospodarz jest dostępny we własnym wnętrzu podczas wizyty.

W [rozmowie](NPC_SYSTEM.md) wybierz temat lub wpisz pytanie, np. „Co lubisz robić?” albo „Gdzie jesteśmy?”. Odpowiedzi są oskryptowane. „Wróć do tematu” pozwala podjąć zapamiętany wątek. Znajomość rozwija się dzięki rozmowom i wspólnym aktywnościom. U Kenza liczy się nagroda quizowa, u Biscuita zamówienie, a u Mochiego ukończenie poszukiwań. Przerwa w grze niczego nie odbiera.

[Profil w przeglądarce](SECURITY.md) zachowuje postać, spotkania, ostatni temat każdego NPC, ostatni produkt, rekord, nagrody, saldo i zawartość plecaka. Po powrocie do menu lub odświeżeniu strony nowy spacer zaczyna się rano na placu. Pozycja, pora dnia oraz niedokończone rundy i poszukiwania pozostają tylko w bieżącym spacerze.

## Zasady rozwoju

Świat powinien zajmować większość ekranu. Zachowaj dostęp do ustawień dźwięku i ograniczenia animacji. Unikaj presji czasu i kar za nieobecność. Mieszkańcy muszą być jawnie oznaczeni jako postacie gry.

Podstawowy kontakt społeczny ma pozostać bezpłatny. Sugestie poznania innych graczy wymagają obustronnej zgody i zrozumiałego powodu, np. wspólnego hobby. Tryb randkowy ma być opcjonalny. Docelowe zakupy mogą obejmować kosmetykę. Wykluczone są płatne przewagi, hazard, płatne losowania, agresywne FOMO i rzeczywiste płatności w MVP.
