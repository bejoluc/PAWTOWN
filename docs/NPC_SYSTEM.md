# Zachowanie mieszkańców

## Lokalna symulacja w 0.1.x

Moduł [world](../src/world) prowadzi trzech mieszkańców między punktami ich własnych tras na [placu](../src/plaza.ts). Każdy po odczekaniu pauzy wybiera kolejny punkt w pętli. Nawigacja sprawdza odcinki względem granic i przeszkód, a przy braku bezpośredniego przejścia szuka drogi na siatce. Wybrany mieszkaniec czeka na gracza. Po osiągnięciu zasięgu interakcji i sprawdzeniu drogi między nimi `World.update` zwraca identyfikator NPC. [Town](../src/Town.tsx) otwiera okno i wstrzymuje symulację.

## Dialog

[getDialogue](../src/dialogue.ts) przyjmuje identyfikator mieszkańca, informację o wcześniejszym spotkaniu, flagę nagrody AstroQuizu i temat. Przy otwieraniu rozmowy należy odczytać stan spotkania sprzed tej wizyty. Powitanie zmienia się przy kolejnym spotkaniu. Tylko Kenzo dostaje informację o zdobytej nagrodzie. Odpowiedzi na dwa pozostałe tematy są stałe.

`ScriptedDialogProvider` dobiera gotowy tekst lokalnie. Pamięć spotkań znajduje się w polu `Profile.met` w [zapisie](../src/save.ts). `Town` dodaje identyfikator przy zamknięciu rozmowy, również kiedy gracz przechodzi do AstroQuizu. Moduł dialogów nie przechowuje historii wypowiedzi ani pseudonimu. Stan nagrody należy do logiki gry, dialog tylko go komentuje.

## Granice obecnego interfejsu

`AIProvider.reply` dopuszcza `string | Promise<string>`, ale `getDialogue` zwraca wyłącznie `string` z konkretnego dostawcy. React wywołuje tę funkcję podczas renderowania. Dziś jest ona czysta i synchroniczna. Wywoływanie z tego miejsca modelu groziłoby powtarzaniem żądań przy kolejnych renderach. Przyszłe wysłanie wiadomości powinno uruchamiać się raz, po akcji gracza.

Żarty o innych mieszkańcach są częścią scenariusza. Harmonogramy, rozmowy w parach, czat i zadanie fabularne opisuje [projekt Living World](LIVING_WORLD.md). To propozycje kolejnego etapu.
