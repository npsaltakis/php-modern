# Εβδ. 4 – Μέρα 5: PHPStan και Rector 🔍

Δύο εργαλεία που διαβάζουν τον κώδικά σου **χωρίς να τον τρέξουν**: το ένα βρίσκει bugs, το άλλο τον εκσυγχρονίζει αυτόματα.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. PHPStan: στατική ανάλυση
Βρίσκει λάθη που αλλιώς θα έβλεπες στην παραγωγή: μέθοδοι που δεν υπάρχουν, `null` που δεν ελέγχθηκε, λάθος τύποι, κώδικας που δεν εκτελείται ποτέ.
```bash
composer require --dev phpstan/phpstan
```
`phpstan.neon`:
```yaml
parameters:
    level: 6
    paths:
        - src
        - tests
```
```bash
vendor/bin/phpstan analyse
```

### 2. Τα levels (0 → 10)
| Level | Ελέγχει (περίπου) |
|---|---|
| 0–2 | Άγνωστες κλάσεις / μέθοδοι, λάθος πλήθος ορισμάτων |
| 3–5 | Τύποι επιστροφής, τύποι ορισμάτων, dead code |
| 6 | Λείπουν τύποι (`array` χωρίς περιγραφή του περιεχομένου) |
| 7–8 | Union types, **nullable** (`$user->name` όταν το `$user` μπορεί να είναι null) |
| 9–10 | `mixed` αυστηρά |

✅ Σε νέο project: ξεκίνα από το **max**. Σε παλιό: ξεκίνα χαμηλά, ανέβαινε σταδιακά, και χρησιμοποίησε **baseline** για τα υπάρχοντα λάθη:
```bash
vendor/bin/phpstan analyse --generate-baseline   # «παγώνει» τα παλιά λάθη, πιάνει μόνο τα νέα
```

### 3. Generics σε PHPDoc
Η PHP δεν έχει generics, αλλά το PHPStan καταλαβαίνει τα docblocks:
```php
/** @return list<Task> */
public function pending(): array {}

/** @param array<string, int> $scores */
public function average(array $scores): float {}

/**
 * @template T of object
 * @param class-string<T> $class
 * @return T
 */
public function get(string $class): object {}
```
`list<T>` σημαίνει κλειδιά 0, 1, 2…, και `array<K, V>` οποιαδήποτε κλειδιά. Υπάρχουν και `non-empty-string`, `positive-int`, `array{id: int, title: string}` (shape).

### 4. Rector: αυτόματο refactoring
Μετατρέπει κώδικα με **κανόνες**: από PHP 7 σε 8.5, σε καλύτερες πρακτικές, σε νεότερη έκδοση framework.
```bash
composer require --dev rector/rector
vendor/bin/rector init
```
`rector.php`:
```php
<?php

use Rector\Config\RectorConfig;

return RectorConfig::configure()
    ->withPaths([__DIR__ . '/src', __DIR__ . '/tests'])
    ->withPhpSets()            // όλα τα νέα features, μέχρι την έκδοση του composer.json
    ->withPreparedSets(deadCode: true, codeQuality: true, typeDeclarations: true, earlyReturn: true);
```
```bash
vendor/bin/rector --dry-run   # δείχνει τι θα άλλαζε
vendor/bin/rector             # το κάνει
```
💡 **Για τη δουλειά:** το Rector είναι ο γρηγορότερος τρόπος να ανεβάσεις ένα παλιό project σε PHP 8. Κάνει promotion, `match`, `str_contains`, τύπους και πολλά άλλα, μόνο του.

### 5. Όλα μαζί σε ένα script
```json
"scripts": {
    "cs": "php-cs-fixer fix --dry-run --diff",
    "stan": "phpstan analyse",
    "rector": "rector --dry-run",
    "test": "phpunit",
    "check": ["@cs", "@stan", "@rector", "@test"]
}
```
`composer check` πριν από κάθε commit. Ή αυτόματα στο CI (αύριο).

## Άσκηση (40')
Στο `projects/task-tracker`:

1. PHPStan με level 6 και `composer stan`. Διόρθωσε ό,τι βγάλει.
2. Ανέβα στο level 8: τι νέο βρίσκει; (Συνήθως nullables.)
3. Πρόσθεσε σωστά `@return list<Task>` / `@param` εκεί που έχεις `array`.
4. Ανέβα στο **max** (`level: max`). Μπορείς να φτάσεις στα 0 λάθη;
5. Γράψε σκόπιμα ένα bug: `$this->storage->laod()` και `$task?->title` όπου το `$task` δεν είναι ποτέ null. Τι λέει το PHPStan;
6. Rector με `withPhpSets()` σε ένα **αντίγραφο** του παλιού script της εβδ. 1 (`week01/weekend/old.php`). Δες με `--dry-run` τι εκσυγχρονίζει μόνο του.
7. `composer check` που τρέχει όλα (cs, stan, rector, test).
8. **Bonus:** τρέξε το PHPStan (level 1–3) σε ένα project της δουλειάς σου, σε αντίγραφο. Πόσα λάθη βρίσκει;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 5"`, `git push`.
