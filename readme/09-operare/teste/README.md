[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Testele automate și limitele verificărilor

## Laravel

Din rădăcina proiectului, verifică în `phpunit.xml` mediul `testing`, `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:` și `DB_URL` gol. Verifică și eventualele variabile suprascrise în shell sau o configurație memorată. Testele pot recrea schema bazei selectate. Folosește o bază izolată.

```powershell
php vendor/bin/phpunit
```

Pentru a restrânge verificarea folosește, de exemplu, `php vendor/bin/phpunit --filter=Crm`. Clasele din `tests/Feature` se pot localiza și din capitolul funcției testate.

| Schimbare | Cazuri de păstrat |
|---|---|
| Drepturi CRM | Acces direct la altă sală, rol egal sau superior, permisiuni în plus, revocare |
| Casă și recepție | Duplicarea vânzării, reînnoire, identificare, anulare, două săli |
| Program și rezervări | Fus orar, schimbarea orei, rulare repetată, ultimul loc, anulare |
| Jurnal | Proprietar, cardio, serii, exercițiu anterior, granițe de an |
| Demo | Repetarea importului și evitarea schimbării unui cont deja existent |

## Aplicația membrului

Din rădăcină, după instalarea dependențelor din [Pornire locală și instalare](../../01-proiect/pornire/README.md).

```powershell
Set-Location mobile
node --test "src/*.test.js"
npm.cmd run lint
npm.cmd run typecheck
```

La 15 decembrie 2026 au trecut **294 de teste PHP cu 1 506 de aserțiuni**. [Testele selectorului demo](../../../tests/Feature/CrmAccountSwitcherTest.php) verifică drepturile, schimbarea sesiunii și administrarea în două baze separate. [Testele pentru antrenori](../../../tests/Feature/CrmTrainerTest.php) verifică atribuirea, intervalele, anulările, izolarea și frecvența. La integrarea anterioară au trecut **55 de teste Node**, ESLint și TypeScript. Vezi [Unde am rămas](../../UNDE-AM-RAMAS.md).

Aceste verificări nu reproduc concurența dintre procese pe MySQL, camera unui dispozitiv real, serviciile externe în producție sau toate acțiunile manuale în browser.

## În proiect

- [phpunit.xml](../../../phpunit.xml)
- [tests/TestCase.php](../../../tests/TestCase.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
- [tests/Feature/CrmDemoSeederTest.php](../../../tests/Feature/CrmDemoSeederTest.php)
- [tests/Feature/BookingApiTest.php](../../../tests/Feature/BookingApiTest.php)
- [mobile/package.json](../../../mobile/package.json)
- [mobile/tsconfig.json](../../../mobile/tsconfig.json)
- [mobile/eslint.config.js](../../../mobile/eslint.config.js)
