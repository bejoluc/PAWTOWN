# Zmiany

## 0.2.0 · 18 grudnia 2026 · Sprint 03

- Z placu można wejść do dwóch grywalnych wnętrz i wrócić pod właściwe drzwi. Przewodnik prowadzi do obiektów w bieżącej lokacji. Profil odnajduje mieszkańców także w innych budynkach.
- W kawiarni działają zakupy, stolik i kanapa. Biscuit pamięta ostatnie zamówienie. Plecak otwiera się pod licznikiem monet. [Migracja profili 0.1.x](docs/ECONOMY.md) zachowuje postęp i rozdziela saldo od jednorazowych nagród.
- Obserwatorium ma teleskop, mapę gwiazd i ruchomy model planet. AstroQuiz losuje sześć z [24 pytań](docs/ASTRO_SOURCES.md). Przy powtórce pomija poprzedni zestaw.
- Mochi zaprasza na Bone Hunt z trzema wskazówkami i jednorazową nagrodą 12 monet. W parku można też kopnąć piłkę.
- Trzej oznaczeni NPC mają plan dnia, powitania, pamięć tematu i znajomości wynikające ze wspólnych aktywności. Lokalny czat rozpoznaje polskie pytania. Surowe wiadomości nie trafiają do profilu.
- Dodano [zrzuty i scenariusze odbioru](docs/PROGRESS.md), testy przejść, nagród, migracji i rozmowy bez sieci. Wersje zależności pozostają bez zmian.

## 0.1.1 · 18 grudnia 2026 · Sprint 02

- Kenzo ma własną sylwetkę, granatową apaszkę i złotego Saturna. Grywalny husky zachował dotychczasową grafikę. Nowe postacie mogą mieć własną ilustrację niezależnie od rasy.
- Poprawiono wybór psa na niskich ekranach, dotykanie sylwetek i rozmieszczenie podpisów przy krawędziach mapy. Mieszkańcy ustępują graczowi miejsca.
- Utrata fokusu przerywa ruch. Poprawiono powrót fokusu po zamknięciu okna i przechodzenie klawiaturą przez AstroQuiz.
- Zachowano format zapisu v0.1.0. Dodano 15 testów jednostkowych, 4 scenariusze Playwright oraz [workflow CI](.github/workflows/ci.yml).
- Dodano [porównanie wizualne](docs/PROGRESS.md), [instrukcję testu na telefonie](docs/PHONE_TEST.md) i [projekt Living World](docs/LIVING_WORLD.md). W grze nadal działa trzech oskryptowanych NPC.

## 0.1.0 · 17 grudnia 2026 · Lokalna Faza 1

- Powstała gra na React, TypeScript, Vite i Phaser z oryginalnym wizerunkiem Kenza oraz trzema kadrami startowymi.
- Dodano dobrowolny quiz osobowości, osiem wybieralnych ras, profil i lokalny zapis.
- Powstał plac z parkiem i obserwatorium. Obsługuje chodzenie, dotyk, omijanie przeszkód, trzy interaktywne obiekty oraz trzech mieszkańców.
- Dodano rozmowy, AstroQuiz, rekord, jednorazową nagrodę i ustawienia dostępności.
- Dodano testy jednostkowe, ścieżki Playwright i [raport weryfikacji](docs/PROGRESS.md). Gra pozostaje lokalna.
