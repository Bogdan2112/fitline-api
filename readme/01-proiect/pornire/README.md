[Fitline](../../README.md) / [Proiect și instalare](../README.md)

# Pornire locală și instalare

Comenzile pornesc din rădăcina `fitline-api`, unde se află `artisan`. Proiectul a fost dezvoltat cu PHP 8.4, Laravel 13, Composer 2 și Node.js 24. Pentru conexiunea aleasă ai nevoie de extensia PDO corespunzătoare. Vezi [Configurare, medii și secrete](../../01-proiect/configurare/README.md) înainte de prima migrare.

## Instalarea existentă pe Windows

1. Dacă baza configurată este MySQL local, pornește MySQL din XAMPP. Serverul Laravel pornit mai jos poate servi singur CRM-ul și API-ul.
2. Păstrează `.env` și cheia existente. Verifică migrările înainte de a le aplica.

```powershell
php artisan migrate:status --no-interaction
php artisan migrate --no-interaction
php artisan serve --host=127.0.0.1 --port=8000 --no-interaction
```

În browser, pe serverul pornit, deschide `/crm/login`. Ruta `/` răspunde cu JSON de stare. Pentru conturi vezi [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) și [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md). Pentru a opri un server pornit în terminal folosește Ctrl+C în terminalul lui.

## Instalare nouă pe SQLite

```powershell
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
if (-not (Test-Path database/database.sqlite)) { New-Item database/database.sqlite -ItemType File }
```

Setează `DB_CONNECTION=sqlite` și verifică destinația bazei. **Doar dacă instalarea este nouă și APP_KEY lipsește**, execută `php artisan key:generate --no-interaction`. Continuă cu migrarea și serverul de mai sus. Pentru imaginile publice de pe discul local, dacă legătura lipsește, rulează `php artisan storage:link --no-interaction`.

## Interfața membrului

Într-un al doilea terminal deschis la rădăcină, instalează dependențele la prima pornire sau după schimbarea lock-ului.

```powershell
Set-Location mobile
npm.cmd ci
npm.cmd run web
```

Pentru Android există `npm.cmd run android`. iOS are propriul mediu de dezvoltare. Pentru adresele emulatorului și telefonului vezi [Cum ajunge aplicația Expo la Laravel](../../08-mobile/conexiune/README.md). Pentru generarea automată a claselor folosește separat [Generarea automată a calendarului](../../05-clase/scheduler/README.md). Nu rula seedere de demonstrație pentru simpla pornire a aplicației.

## În proiect

- [artisan](../../../artisan)
- [composer.json](../../../composer.json)
- [package.json](../../../package.json)
- [mobile/package.json](../../../mobile/package.json)
- [.env.example](../../../.env.example)
- [phpunit.xml](../../../phpunit.xml)
