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

## Sprint 02 · testy i łańcuch dostaw

- [Test na telefonie](PHONE_TEST.md) domyślnie używa przekierowania USB i podglądu na `127.0.0.1`. Autoryzuj tylko zaufany komputer. Po próbie usuń regułę i przywróć ustawienia. Wystawienie podglądu w LAN wymaga osobnej zgody.
- [CI](../.github/workflows/ci.yml) uruchamia się dla `pull_request` oraz zmian na `main`. GitHub udostępnia maszynę Ubuntu na czas zadania. Token ma wyłącznie `contents: read`. Checkout nie zapisuje poświadczeń. Akcje są przypięte do pełnych identyfikatorów commitów [checkout](https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1) i [setup-node](https://github.com/actions/setup-node/commit/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce). Wyłączono automatyczny cache npm. Brak wdrożeń i odwołań do sekretów projektu.
- `npm ci --ignore-scripts` pomija skrypty instalacyjne. Kolejne kroki nadal wykonują kod z PR i zależności, w tym CLI Playwright. Sprawdzaj zmiany workflow, skryptów npm i lockfile przed dopuszczeniem niezaufanego PR. Nie przenoś tych kroków do `pull_request_target` ani na prywatny komputer z sekretami. Zobacz [zalecenia GitHub](https://docs.github.com/en/actions/reference/security/secure-use) i [konfigurację Playwright](https://playwright.dev/docs/ci).
- Weryfikuj zależności oddzielnie przez `npm audit`. Wynik dotyczy znanych zgłoszeń w chwili kontroli. Każdą aktualizację oceń pod kątem kompatybilności i powtórz testy.

## Projekt Living World

W v0.1.1 nie ma pola czatu ani wywołań modelu. [Projekt v0.2](LIVING_WORLD.md) ogranicza treść czatu do pamięci bieżącej rozmowy. Do profilu mogą trafić wyłącznie zweryfikowane identyfikatory tematów i etap zadania. Wiadomości i wynik opcjonalnego modelu traktuj jako niezaufany tekst. Nawet przy skutecznym prompt injection autor wypowiedzi nie może uruchomić narzędzi, zmienić salda ani zatwierdzić zadania. Weryfikuj to testami reguł gry. [Wskazówki OWASP](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) obejmują też minimalizację uprawnień i kontrolę odpowiedzi.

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
