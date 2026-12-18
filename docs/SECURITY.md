# Bezpieczeństwo i prywatność

## Sprint 03 · lokalna gra solo v0.2.0

Serwer deweloperski i lokalny podgląd domyślnie nasłuchują na `127.0.0.1`. Mieszkańcy, rozmowy, minigry i zakupy działają po stronie przeglądarki. Gra nie ma kont, komunikacji z innymi graczami, zdalnej bazy, modelu językowego, kluczy API ani płatności. Oznaczenie 18+ informuje o grupie docelowej. Gra nie weryfikuje wieku.

[Zapis](../src/save.ts) używa dwóch kluczy `localStorage` w obrębie danego adresu i portu.

| Klucz | Dane | Usuwanie |
| --- | --- | --- |
| `pawtown.profile.v1` | Wersja formatu, pseudonim, rasa, poznani NPC, identyfikatory ostatnich tematów i ostatniego produktu, rekord AstroQuizu, znaczniki nagród, saldo i liczby sztuk w plecaku | Ustawienia → Usuń lokalny profil → Usuń profil |
| `pawtown.preferences.v1` | Dźwięk i ograniczenie animacji | Pozostają po skasowaniu profilu. Aby usunąć również te ustawienia, wyczyść dane witryny w przeglądarce. |

## Zapis, migracja i monety

Klucz profilu pozostał ten sam. Nowy dokument ma pole `version` równe 2. Aplikacja rozpoznaje profil 0.1.x po braku wersji i nowych pól. Zachowuje pseudonim, rasę, spotkania i rekord. Dawne saldo wynikało wyłącznie z rekordu. Przy migracji wynik 4–6 daje 20 monet i oznacza nagrodę quizową jako odebraną. Pozostałe profile zaczynają z saldem 0. Gra przelicza stary format w pamięci, a przy kolejnej zmianie profilu zapisuje cały dokument w nowym formacie.

Nie ma kopii zapasowej w chmurze ani synchronizacji. Migracja działa w tej samej przeglądarce pod tym samym adresem i portem. Nie uruchamiaj starszej wersji gry na tym samym zapisie po migracji. Stary kod przy kolejnej zmianie profilu może usunąć nowe pola. Równoległe karty również mogą nadpisać sobie postęp.

Przy odczycie i przed zapisem gra weryfikuje m.in. pseudonim, rasę, unikalność znanych identyfikatorów NPC, tematy, rekord od 0 do 6 lub brak rekordu oraz zgodność nagrody quizowej z wynikiem. Pseudonim ma 1–14 znaków, zaczyna się literą lub cyfrą i dopuszcza także spacje, łączniki i podkreślenia. Saldo i ilości muszą być nieujemnymi liczbami całkowitymi. Saldo i wartość przedmiotów muszą mieścić się w budżecie zdobytych nagród. [Reguły ekonomii](ECONOMY.md) odrzucają nieznany produkt, zakup bez środków i użycie pustej pozycji. Oddzielne znaczniki nagród zapobiegają ponownej wypłacie po wydaniu monet.

Nieznana wersja, niekompletny dokument v2 lub uszkodzony JSON powodują ostrzeżenie. [Aplikacja](../src/App.tsx) pozwala na grę tymczasową i nie nadpisuje wadliwego profilu. Usunięcie go w ustawieniach wymaga potwierdzenia i kasuje również postęp sesji tymczasowej. Gdy przeglądarka odmawia zapisu, po odświeżeniu można utracić zmiany.

**Granica zaufania.** Użytkownik przeglądarki może odczytać, zmienić lub usunąć profil, w tym spreparować prawidłowo wyglądający zapis. Walidacja wykrywa część niespójności. Nie przenoś lokalnego salda ani ekwipunku do przyszłej ekonomii serwerowej jako zweryfikowanego stanu. Unikaj danych osobowych i sekretów. Zobacz [zalecenia OWASP dla pamięci przeglądarki](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage).

## Czat z NPC

[Okno rozmowy](../src/Conversation.tsx) przyjmuje do 160 jednostek UTF-16 i ogranicza wysyłanie do jednej wiadomości na sekundę w otwartym oknie. React wyświetla wpis jako tekst. Szkic, bieżące pytanie i odpowiedź pozostają w oknie do zamknięcia rozmowy. Gra nie zapisuje historii czatu, surowych wypowiedzi ani odpowiedzi quizu osobowości w profilu.

[Rozpoznawanie intencji](../src/dialogue.ts) dobiera temat lokalnie. Pamięć rozmowy zawiera najwyżej jeden identyfikator tematu na NPC. Powitanie i nierozpoznana wiadomość nie zastępują zapamiętanego tematu. Odrębnie przechowywane są spotkania i identyfikator ostatniego zamówienia. Usunięcie profilu kasuje te informacje razem z postępem.

Oskryptowany dostawca dostaje temat i ograniczony kontekst. Kenzo może odnieść się do nagrody quizowej, Biscuit do produktu z katalogu, a Mochi do ukończenia poszukiwań. Wpis gracza nie uruchamia poleceń, zakupów ani wypłat. Integracja z modelem wymaga osobnej decyzji i oceny ryzyka. Zachowaj rozdzielenie tekstu od reguł gry oraz [zalecenia OWASP dotyczące prompt injection](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).

## Sprint 02 · testy i łańcuch dostaw

- [Test na telefonie](PHONE_TEST.md) domyślnie używa przekierowania USB i podglądu na `127.0.0.1`. Autoryzuj tylko zaufany komputer. Po próbie usuń regułę i przywróć ustawienia. Wystawienie podglądu w LAN wymaga osobnej zgody.
- [CI](../.github/workflows/ci.yml) uruchamia się dla `pull_request` oraz zmian na `main`. GitHub udostępnia maszynę Ubuntu na czas zadania. Token ma wyłącznie `contents: read`. Checkout nie zapisuje poświadczeń. Akcje są przypięte do pełnych identyfikatorów commitów [checkout](https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1) i [setup-node](https://github.com/actions/setup-node/commit/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce). Wyłączono automatyczny cache npm. Brak wdrożeń i odwołań do sekretów projektu.
- `npm ci --ignore-scripts` pomija skrypty instalacyjne. Kolejne kroki nadal wykonują kod z PR i zależności, w tym CLI Playwright. Sprawdzaj zmiany workflow, skryptów npm i lockfile przed dopuszczeniem niezaufanego PR. Nie przenoś tych kroków do `pull_request_target` ani na prywatny komputer z sekretami. Zobacz [zalecenia GitHub](https://docs.github.com/en/actions/reference/security/secure-use) i [konfigurację Playwright](https://playwright.dev/docs/ci).
- Weryfikuj zależności oddzielnie przez `npm audit`. Wynik dotyczy znanych zgłoszeń w chwili kontroli. Każdą aktualizację oceń pod kątem kompatybilności i powtórz testy.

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
