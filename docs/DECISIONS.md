# Decyzje

## 18 grudnia 2026 · Sprint 02

- **Kenzo.** [Rejestr wyglądu](../src/appearance.ts) dobiera ilustrację po identyfikatorze NPC. Domyślna grafika rasy wystarcza do dodania mieszkańca. Osobny klucz tekstury Kenza pozwala jednocześnie wyświetlić grywalnego husky. Nie zmieniamy zapisu ani wyboru ośmiu ras.
- **Odległość.** Mieszkaniec może ustąpić w bok. W ciasnym miejscu dopuszczamy chwilowe przenikanie, aby gracz nie utknął. Wzajemne omijanie się mieszkańców trzeba sprawdzić przy współdzielonych trasach w v0.2.
- **Czytelność.** Rozmiary etykiet i przycisków mierzymy po zmianach układu. Położenie dobieramy w pikselach ekranu, ponieważ kamera zmienia skalę mapy niezależnie od interfejsu. Dotyk psa korzysta z jego położenia. Pełny pseudonim jest w profilu.
- **CI.** Node 24, czysta instalacja z lockfile, Chromium dobrany do wersji Playwright i jeden proces testów dla wspólnego portu 4173. Zachowujemy lokalną obsługę Chrome. Wydzielony etap z Phaserem nadal ładuje się dopiero po wejściu do gry. Decyzję o zmianie podziału paczek uzależniamy od pomiaru na telefonie.
- **Następny sprint.** Proponujemy najpierw działający lokalnie [Living World](LIVING_WORLD.md) z jawnie oskryptowanymi odpowiedziami. Kroki zadania mają wynikać z reguł gry. Opcjonalny eksperyment z modelem wymaga odrębnej decyzji.

## 17 grudnia 2026

- **Zakres.** Jedna gra lokalna i jedna mapa. Domyślna rasa Corgi, dobrowolny quiz i możliwość zmiany psa bez kasowania postępu. Bez logowania i bez pozorowania społeczności. Decyzja o dalszym zakresie należy do Błażeja.
- **Biblioteki.** Sprawdzono oznaczenia latest, engines i peerDependencies w npm oraz dokumentację [React](https://react.dev/versions), [Vite](https://vite.dev/guide/), [Phaser](https://phaser.io/oss/docs/), [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro) i [typescript-eslint](https://typescript-eslint.io/users/dependency-versions/). Zainstalowano React 19.3.1, Vite 8.4.4 i Phaser 4.3.0. TypeScript 6.0.3 mieści się w wymaganym przez typescript-eslint 8.76.0 zakresie poniżej 6.1. Najnowszy TypeScript 7.0.2 był poza nim. Vitest 5.1.2 pomija Node 25 w deklarowanych wersjach, dlatego wybrano 4.1.12. Zależności blokuje plik lock.
- **Renderowanie.** Phaser Canvas 2D wystarczył dla czterech psów, jednej malowanej planszy i efektów. Otwieranie gry ładuje jedynie menu i moduły UI. Pakiet Phaser jest duży i pobierany przy wejściu na mapę. Sprawdzić budżet na słabszym urządzeniu przed rozbudową.
- **Poziom.** Malowana plansza daje gotową kompozycję. Zmiany położenia obiektów wymagają ręcznej synchronizacji kolizji. Nie ma wnętrz. Na małym ekranie kamera podąża za psem, a profil pozwala odwiedzić niewidocznego NPC.
- **Nagroda.** Wynik 4/6 odblokowuje 20 monet. Saldo wynika z rekordu, więc przejście rundy ponownie nie powiela nagrody. Na tym etapie nie ma wydawania środków.
- **Testy.** Playwright 1.66.0 korzysta z Chrome, bo lokalny Chromium 1255 różnił się od wymaganej rewizji 1259. Serwer testowy działa wewnątrz procesu przez Vite preview. Usunięto zależność od zamykania drzewa procesów npm, które na tym Windows pozostawiało uruchomiony podgląd.
