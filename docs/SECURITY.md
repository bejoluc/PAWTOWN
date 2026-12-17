# Bezpieczeństwo i prywatność

## Faza 1 · lokalna gra solo

Serwer deweloperski nasłuchuje na `127.0.0.1`. Gra nie wymaga kont, czatu, bazy danych, kluczy API ani usług AI. Oznaczenie 18+ informuje o grupie docelowej. Prototyp nie weryfikuje wieku.

[Zapis](../src/save.ts) używa dwóch kluczy `localStorage` w obrębie danego adresu i portu.

| Klucz | Dane | Usuwanie |
| --- | --- | --- |
| `pawtown.profile.v1` | Pseudonim, rasa, lista poznanych NPC, najlepszy wynik AstroQuizu | Ustawienia → Usuń lokalny profil → Usuń profil |
| `pawtown.preferences.v1` | Dźwięk i ograniczenie animacji | Pozostają po skasowaniu profilu. Aby usunąć również te ustawienia, wyczyść dane witryny w przeglądarce. |

Odpowiedzi quizu osobowości i treści rozmów nie wchodzą do zapisu. Pseudonim ma 1–14 znaków, zaczyna się literą lub cyfrą i dopuszcza też spacje, łączniki i podkreślenia. Przy odczycie aplikacja sprawdza pseudonim, rasę, znane i niepowtarzające się identyfikatory NPC oraz zakres wyniku. Nie wyświetlaj danych gracza jako surowego HTML.

**Granica zaufania.** Osoba korzystająca z tego samego profilu przeglądarki może odczytać, zmienić lub skasować postęp. Unikaj danych osobowych i sekretów. Równoległe karty mogą nadpisać sobie wyniki. Monety wynikają z rekordu, więc ponowna wygrana ich nie sumuje. Ręczna zmiana rekordu może jednak odblokować nagrodę. Nie przenoś takiego salda do ekonomii serwerowej. Zobacz [zalecenia OWASP dla pamięci przeglądarki](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage).

## Wstępny model zagrożeń dla multiplayera

Poniższe mechanizmy to wymagania przyszłych etapów. Przed integracją rozrysuj faktyczny przepływ danych między klientem, serwerem, bazą i moderacją. Traktuj klienta oraz jego zapis jako niezaufane. Chroń sesje, prywatne wiadomości, bezpieczeństwo uczestników, integralność nagród i dostępność gry.

| Zagrożenie | Zabezpieczenie do wdrożenia | Próba odbiorowa |
| --- | --- | --- |
| Podmiana identyfikatora, dostęp do cudzej rozmowy | Tożsamość z sesji i [autoryzacja każdego obiektu](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html). W Supabase ograniczyć uprawnienia i włączyć [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) dla wszystkich wystawionych tabel. | Konto A nie może odczytać, zmienić ani subskrybować prywatnych danych B. |
| Kradzież sesji, spam, zalew połączeń | [WSS, lista dozwolonych źródeł, uwierzytelnienie i autoryzacja wiadomości](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html). Ograniczyć rozmiar, tempo i liczbę połączeń. | Odrzucić obce źródło, wygasłą sesję, zbyt duże dane i serię ponad limit. |
| XSS, SQL injection | Sprawdzać schematy, długości i typy po stronie serwera. Renderować tekst jako tekst i stosować [zapytania parametryzowane](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html). | Treść nie wykonuje kodu i nie zmienia struktury zapytania. |
| Fałszywy wynik, teleport, powtórzenie żądania | Serwer rozstrzyga ruch, uprawnienia, wyniki, ekwipunek i walutę. Nagrodę zapisać w transakcji z unikalnym kluczem gracza i osiągnięcia. | Dwa równoczesne żądania dają jeden wpis. Serwer odrzuca ruch poza mapę. |
| Nękanie, kontakt bez zgody, osoby niepełnoletnie | Przed kontaktem społecznym ocenić ryzyko wieku i dobrać ochronę wykraczającą poza deklarację. Wdrożyć blokady, zgłoszenia i moderację. Prywatne wiadomości oraz sugestie znajomości wymagają zgody. | Cofnięcie zgody lub blokada zatrzymuje dalszy kontakt i zaproszenia. Zgłoszenie trafia do moderatora. |
| Wyciek danych, sekretów lub nadużycie modelu | Minimalizować dane i logi. Ustalić retencję oraz usuwanie kont. Sekrety trzymać na serwerze. Opcjonalny model otrzymuje ograniczony kontekst, limit kosztu i czasu. Nie może wykonywać akcji gry ani zapytań do bazy. | Sprawdzić usunięcie danych i brak sekretów w buildzie. Polecenie w tekście gracza nie daje dostępu do cudzych danych ani waluty. |

Przed publicznymi testami powtórz ocenę na dwóch niezależnych klientach, udokumentuj wyjątki i ustal procedurę reagowania na nadużycia. Publikacja wymaga zgody właściciela.
