# Monety i plecak · v0.2.0

Nowy gracz zaczyna z pustym plecakiem i saldem 0. Potrzebuje monet wyłącznie do dobrowolnych zakupów. Wstęp do budynków, rozmowy i obie zabawy pozostają dostępne przy zerowym saldzie. Nie ma płatności, głodu, dat ważności ani strat za nieobecność.

## Nagrody

| Aktywność | Warunek | Monety | Znacznik w profilu |
| --- | --- | ---: | --- |
| AstroQuiz Kenza | Pierwszy wynik od 4/6 | 20 | `rewards.astro` |
| Bone Hunt Mochiego | Pierwsze ukończone poszukiwanie | 12 | `rewards.bones` |

Gracz może zdobyć łącznie 32 monety na profil. Kolejne rundy są bezpłatne i mogą poprawić rekord. Wydanie wszystkich monet nie odnawia nagród.

## Kawiarnia Biscuita

| Produkt | Identyfikator | Cena | Po użyciu |
| --- | --- | ---: | --- |
| Gwiezdne ciastko | `cookie` | 5 | Na nosie zostaje okruszek. |
| Psie cappuccino | `coffee` | 6 | Na pyszczku pojawiają się wąsy z pianki. |
| Smakołyk Biscuita | `treat` | 8 | Pies merda ogonem. |

Każda nagroda wystarczy na dowolny pojedynczy produkt. Cały zestaw kosztuje 19 monet. Za 20 monet można też kupić dwa cappuccino i smakołyk. Po zakupie wzrasta liczba sztuk w plecaku. **Użyj** w menu kawiarni lub w plecaku zużywa jedną sztukę i pokazuje krótki opis reakcji. Biscuit pamięta identyfikator ostatniego zamówienia nawet po zjedzeniu przysmaku.

## Reguły i zapis

[Logika ekonomii](../src/economy.ts) przyjmuje zweryfikowany profil i identyfikator produktu lub wynik aktywności. Cena pochodzi z katalogu. Zmiany salda, ilości i pamięci zamówienia trafiają do jednego nowego profilu. Nieznany produkt, zbyt niskie saldo i próba użycia brakującego przedmiotu pozostawiają profil bez zmian. [Menu](../src/Cafe.tsx) pomija automatyczne powtórzenia klawiszy i ponowną aktywację tej samej czynności dla tego samego produktu w ciągu 500 ms.

[Zapis](../src/save.ts) pozostaje pod kluczem `pawtown.profile.v1`. Wewnątrz dokumentu pole `version` ma wartość 2. Stary zapis 0.1.x zachowuje pseudonim, rasę, spotkania i rekord. Przy odczycie wynik od 4/6 daje saldo 20 i znacznik odebranej nagrody. Niższy wynik daje saldo 0. Migracja przebiega w pamięci, a gra utrwala nowy format przy kolejnej zmianie profilu.

Przy odczycie i przed zapisem gra sprawdza m.in. kompletność danych, poprawność identyfikatorów, zgodność rekordu z nagrodą quizu, całkowite i nieujemne wartości oraz czy saldo i wartość przedmiotów mieszczą się w uzyskanych nagrodach. Uszkodzony profil nie dostaje ponownie monet w ramach migracji. Użytkownik może zmieniać dane przeglądarki, a karty mogą nadpisywać zmiany. Przyszły serwer powinien sam sprawdzać wyniki aktywności i rozliczać zakupy w transakcjach z unikalnym identyfikatorem operacji. [Granice zaufania](SECURITY.md).
