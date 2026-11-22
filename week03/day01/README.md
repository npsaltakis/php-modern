# Εβδ. 3 – Μέρα 1: Composer και autoload PSR-4 📦

Τέλος τα `require_once 'classes/User.php';`. Το Composer φορτώνει τις κλάσεις μόνο του και διαχειρίζεται τις βιβλιοθήκες.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Τι κάνει το Composer
1. **Βιβλιοθήκες** (dependencies) από το [packagist.org](https://packagist.org)
2. **Autoloading**: φορτώνει την κλάση τη στιγμή που τη χρησιμοποιείς
3. **Scripts**: εντολές του project (`composer test`, `composer lint`)

Το Composer υπάρχει ήδη μέσα στο ddev. Από αυτή την εβδομάδα δουλεύουμε **μέσα στο container**:
```bash
ddev ssh                       # μπαίνεις στο container (PHP 8.5, composer, node)
cd projects/task-tracker       # ο φάκελος του project
composer ...                   # όλες οι εντολές τρέχουν εδώ κανονικά
php bin/app.php
exit                           # βγαίνεις
```
💡 Το `ddev composer` απ' έξω τρέχει πάντα στη **ρίζα** του repo, όχι στον υποφάκελο. Γι' αυτό προτιμάμε το `ddev ssh`.

### 2. `composer.json`
```json
{
    "name": "nikos/task-tracker",
    "type": "project",
    "require": {
        "php": ">=8.4"
    },
    "require-dev": {
        "phpunit/phpunit": "^12.0"
    },
    "autoload": {
        "psr-4": { "App\\": "src/" }
    },
    "autoload-dev": {
        "psr-4": { "Tests\\": "tests/" }
    },
    "scripts": {
        "test": "phpunit"
    }
}
```

### 3. PSR-4: namespace = φάκελος
| Κλάση | Αρχείο |
|---|---|
| `App\Task` | `src/Task.php` |
| `App\Storage\JsonStorage` | `src/Storage/JsonStorage.php` |

Κανόνες: **μία κλάση ανά αρχείο**, και το όνομα του αρχείου ίδιο με της κλάσης (και με κεφαλαία-πεζά!).

```php
<?php
// bin/app.php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';   // το μόνο require που χρειάζεσαι

use App\Task;

$task = new Task('Διάβασμα PHP');
```

### 4. Εντολές
```bash
composer init                       # νέο composer.json (ερωτήσεις)
composer require symfony/console    # βιβλιοθήκη για την παραγωγή
composer require --dev phpunit/phpunit   # μόνο για development
composer install                    # εγκαθιστά ό,τι λέει το composer.lock
composer update                     # νεότερες εκδόσεις, ενημερώνει το .lock
composer dump-autoload              # μετά από αλλαγή στο "autoload"
composer outdated                   # τι έχει νεότερη έκδοση
composer audit                      # γνωστά κενά ασφαλείας 🔐
```

### 5. `composer.lock` και `vendor/`
- `composer.lock`: οι **ακριβείς** εκδόσεις που εγκαταστάθηκαν. ✅ **Ανεβαίνει** στο git (για projects), ώστε όλοι να έχουν ίδιες εκδόσεις.
- `vendor/`: ❌ **δεν** ανεβαίνει. Το ξαναφτιάχνεις με `composer install`.

### 6. Εκδόσεις (semver)
`^12.0` σημαίνει ≥ 12.0 και < 13.0 (χωρίς breaking changes). `~12.1` σημαίνει ≥ 12.1 και < 13.0. Συνήθως βάζουμε `^`.

## Άσκηση (40')
Το project που θα μεγαλώνει όλη την εβδομάδα: `projects/task-tracker/`.

1. `mkdir -p projects/task-tracker && cd projects/task-tracker`
2. `composer init` (όνομα `<εσύ>/task-tracker`, type project, χωρίς dependencies προς το παρόν).
3. Πρόσθεσε στο `composer.json` το `autoload` PSR-4 `App\\` → `src/` και τρέξε `composer dump-autoload`.
4. `src/Task.php`: `final class Task` (namespace `App`) με readonly `title` και `createdAt` (`DateTimeImmutable`), και `private(set) bool $done`.
5. `src/Priority.php`: `enum Priority: string` (low, normal, high). Πρόσθεσέ το στο `Task`.
6. `bin/app.php`: `require` του autoload, φτιάξε 3 tasks και τύπωσέ τα.
7. `composer require nesbot/carbon` και τύπωσε το `createdAt` με `diffForHumans()` στα ελληνικά. Κοίτα τι μπήκε στο `composer.json` και στο `composer.lock`.
8. Τρέξε `composer audit` και `composer outdated`.
9. **Bonus:** πρόσθεσε `"scripts": { "start": "php bin/app.php" }` και τρέξε `composer start`.

⚠️ Έλεγξε ότι το `vendor/` **δεν** εμφανίζεται στο `git status` (υπάρχει στο `.gitignore`).

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 1"`, `git push`.
