# Zachowanie mieszkańców · v0.2.0

## Plan dnia

[Walk](../src/walk.ts) zaczyna spacer rano i zmienia porę co 60 sekund aktywnej symulacji. Podczas podejścia do rozmówcy lub obiektu odkłada zmianę do zakończenia albo przerwania marszu. Otwarcie okna gry lub ukrycie karty wstrzymuje zegar. Po wieczorze znów przychodzi poranek.

| Mieszkaniec | Poranek | Popołudnie | Wieczór |
| --- | --- | --- | --- |
| Kenzo | Wita na placu | Szuka okularu na placu | Ustawia teleskop w obserwatorium |
| Biscuit | Spaceruje przy kawiarni | Dogląda wypieków w kawiarni | Spaceruje przy kawiarni |
| Mochi | Szuka tropów w parku | Odpoczywa przy płotku | Pilnuje piłki |

Gospodarz czeka w swoim budynku zawsze, gdy gracz wchodzi do środka. Po wyjściu zostaje tam do kolejnej zmiany pory lub następnego przejścia przez drzwi. `Walk.locationOf` wskazuje jedną lokację dla każdego mieszkańca. Profil pokazuje to miejsce, aktualne zajęcie i przycisk „Odwiedź”. Park stanowi część mapy placu.

## Ruch i powitania

[World](../src/world/index.ts) porusza tylko mieszkańcami z trasą na aktywnej mapie. Zmiana lokacji wynika z planu dnia lub wizyty gracza. Poza bieżącą mapą gra nie symuluje poszczególnych kroków psów. Wybrany rozmówca czeka na gracza. Dialog otwiera się w odległości do 106 px bez przeszkody między postaciami.

Przy mijaniu gracza mieszkaniec może [ustąpić w bok](../src/world/spacing.ts). Na wąskim przejściu sylwetki mogą chwilowo się przenikać. Mechanizm zachowuje odstęp między graczem a NPC. Pary NPC nie omijają się wzajemnie.

[Town](../src/Town.tsx) pokazuje krótkie zaproszenie przy pierwszym zbliżeniu do danego NPC w bieżącej porze. Osobno wita gospodarz po wejściu do budynku. Zaproszenie znika po 3,4 s, bez przejmowania sterowania. Podczas Bone Hunt i przy otwartym oknie jest ukryte. Skrót NPC widać przy imieniu na mapie, w profilu, w powitaniach i w rozmowie.

## Rozmowa lokalna

[Conversation](../src/Conversation.tsx) pokazuje imię z oznaczeniem NPC, rolę, informację o oskryptowanych dialogach, dwa tematy i akcję związaną z mieszkańcem. Można też wpisać pytanie i nacisnąć Enter lub „Wyślij”. Wpisywanie tekstu nie steruje ruchem psa.

Funkcja [recognize](../src/dialogue.ts) upraszcza polskie litery, odstępy, wielkość liter i interpunkcję. Rozpoznaje powitanie, historię, poradę, zainteresowania, miejsce, aktywność i prośbę o powrót do tematu. Działa na słowach i zwrotach, więc wieloznaczne pytania mogą trafić do innej kategorii. Przy braku dopasowania NPC podpowiada, o co zapytać. Spróbuj „Co lubisz robić?”, „Gdzie jesteśmy?” oraz „Co tu można robić?”.

## Pamięć i znajomość

- [Profil](../src/save.ts) przechowuje poznanych NPC (`met`) i najwyżej jeden rozpoznany temat na mieszkańca (`topics`). Zamknięcie rozmowy lub przejście do aktywności zapisuje spotkanie. Wybór tematu zapisuje się od razu. Powitanie i odpowiedź zastępcza nie nadpisują tematu.
- „Wróć do tematu” lub „O czym rozmawialiśmy?” przywołuje temat z początku wizyty. Przy pierwszej rozmowie można wrócić do ostatniego wybranego tematu. Wątek o przeszłości każdego psa ma dalszy ciąg.
- `familiarity` wyprowadza poziom znajomości z wcześniejszego kontaktu i aktywności. Po spotkaniu lub wyborze tematu pojawia się „Znajomy”. „Przyjaciel” wynika ze zdobycia nagrody AstroQuizu u Kenza, złożenia zamówienia u Biscuita albo ukończenia Bone Hunt u Mochiego. Wydanie monet, użycie przedmiotu i przerwa w grze nie obniżają poziomu.
- Gra przyjmuje jedną wiadomość na sekundę, do 160 jednostek UTF-16. Odrzuca puste wpisy. W oknie pozostają wyłącznie bieżące pytanie i odpowiedź. Zamknięcie usuwa je razem ze szkicem wpisu. Surowa wiadomość jest renderowana jako tekst i nie trafia do profilu, logów ani dostawcy odpowiedzi.

## Granice dostawcy odpowiedzi

`ScriptedDialogProvider` wybiera gotowe kwestie lokalnie. Otrzymuje identyfikator NPC, temat, lokację oraz informacje o powrocie. Tylko Kenzo poznaje stan nagrody AstroQuizu, Biscuit nazwę ostatniego zamówienia z katalogu, a Mochi informację o ukończeniu Bone Hunt. Tekst nie może wywołać akcji, pobrać opłaty ani przyznać nagrody. Aktywność uruchamia osobny przycisk.

`AIProvider.reply` nadal dopuszcza `string | Promise<string>`. Powitanie przy otwarciu okna jest czystą funkcją. Pozostałe odpowiedzi powstają po akcji gracza. Ewentualny dostawca asynchroniczny wymaga obsługi anulowania, limitu czasu i powrotu do skryptu. W tej wersji nie podłączono modelu ani usługi zewnętrznej.
