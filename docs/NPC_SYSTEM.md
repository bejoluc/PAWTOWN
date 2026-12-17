# Zachowanie mieszkańców

## Lokalna symulacja

Moduł [world](../src/world) prowadzi mieszkańców między punktami ich własnych tras. Nawigacja sprawdza odcinki względem granic i przeszkód, a przy braku bezpośredniego przejścia szuka drogi na siatce. Wybranie NPC uruchamia podejście do niego. O otwarciu okna rozmowy decyduje interfejs po osiągnięciu zasięgu interakcji.

## Dialog

[getDialogue](../src/dialogue.ts) przyjmuje identyfikator mieszkańca, informację o wcześniejszym spotkaniu, flagę nagrody AstroQuizu i temat. Przy otwieraniu rozmowy należy odczytać stan spotkania sprzed tej wizyty. Powitanie zmienia się przy kolejnym spotkaniu. Tylko Kenzo dostaje informację o zdobytej nagrodzie. Odpowiedzi na dwa pozostałe tematy są stałe.

`ScriptedDialogProvider` dobiera gotowy tekst lokalnie. Pamięć potrzebna do rozmowy to jeden znacznik spotkania na mieszkańca. Moduł nie przechowuje historii wypowiedzi ani pseudonimu. Stan nagrody należy do logiki gry, dialog tylko go komentuje.

## Rozszerzenia

`AIProvider.reply` zwraca tekst lub obietnicę tekstu. Obecny interfejs wywołuje dostawcę synchronicznego. Przed podłączeniem dostawcy asynchronicznego potrzebne będą obsługa oczekiwania, anulowania, limit czasu i powrót do odpowiedzi lokalnej. Dostawca nie powinien otrzymać referencji do stanu gry ani narzędzi zmieniających ekwipunek lub wynik.

Harmonogramy dobowe, model relacji i rozmowy między NPC pozostają w planie Fazy 2. Żarty o innych mieszkańcach są częścią scenariusza.
