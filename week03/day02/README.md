# Εβδ. 3 – Μέρα 2: Namespaces, PSR-12 / PER, PHP CS Fixer 🎨

Κώδικας που μοιάζει σαν να τον έγραψε ένας άνθρωπος, όσοι κι αν δουλεύουν πάνω του.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Τα PSR που αξίζει να ξέρεις
Τα **PSR** (PHP Standards Recommendations) τα βγάζει το PHP-FIG.
| PSR | Τι ορίζει |
|---|---|
| PSR-1, PSR-12 → **PER Coding Style** | Μορφή κώδικα (κενά, αγκύλες, ονόματα) |
| PSR-4 | Autoloading (χθες) |
| PSR-3 | Interface για loggers (`LoggerInterface`) |
| PSR-7 / PSR-15 / PSR-17 | HTTP μηνύματα και middleware (εβδ. 5) |
| PSR-11 | Interface για containers (Παρασκευή) |
| PSR-20 | Clock (`ClockInterface`), για ελέγξιμο χρόνο |

### 2. Namespaces και `use`
```php
<?php

declare(strict_types=1);

namespace App\Storage;

use App\Task;
use DateTimeImmutable;
use InvalidArgumentException as InvalidArg;   // alias

final class JsonStorage
{
    // ...
}
```
- Μέσα σε namespace, οι κλάσεις της PHP θέλουν `\` ή `use`: `\DateTimeImmutable`
- Οι functions κάνουν fallback στο global namespace, αλλά τα εργαλεία προτιμούν `use function` ή `\strlen()` (λίγο ταχύτερο)

### 3. Βασικοί κανόνες στυλ (PER)
- 4 κενά, όχι tabs
- `{` των **κλάσεων** και των **μεθόδων** σε νέα γραμμή, των `if` / `foreach` στην ίδια
- Μία κενή γραμμή μετά το `namespace` και μετά τα `use`
- `PascalCase` για κλάσεις, `camelCase` για μεθόδους και μεταβλητές, `UPPER_CASE` για σταθερές
- Πάντα visibility (`public` / `private`), και πάντα `{}` ακόμα και σε μονόγραμμα `if`

### 4. 🔧 PHP CS Fixer: το στυλ το διορθώνει μηχάνημα
```bash
composer require --dev friendsofphp/php-cs-fixer
```
`.php-cs-fixer.dist.php`:
```php
<?php

return (new PhpCsFixer\Config())
    ->setRules([
        '@PER-CS' => true,
        '@PHP84Migration' => true,
        'declare_strict_types' => true,
        'ordered_imports' => true,
        'no_unused_imports' => true,
        'final_class' => true,
    ])
    ->setRiskyAllowed(true)
    ->setFinder(PhpCsFixer\Finder::create()->in([__DIR__ . '/src', __DIR__ . '/tests']));
```
```bash
vendor/bin/php-cs-fixer fix --dry-run --diff   # τι θα άλλαζε
vendor/bin/php-cs-fixer fix                    # διόρθωσέ τα
```
💡 Στο VS Code, η επέκταση «PHP CS Fixer» ή η «Intelephense» μορφοποιεί με κάθε αποθήκευση.

✅ **Καλή πρακτική:** δεν συζητάμε για στυλ σε code review. Το λύνει το εργαλείο.

## Άσκηση (40')
Στο `projects/task-tracker`:

1. Μετακίνησε το `Priority` στο `src/Domain/Priority.php` (namespace `App\Domain`) και το `Task` στο `src/Domain/Task.php`. Διόρθωσε τα `use`.
2. `src/Storage/JsonStorage.php` (namespace `App\Storage`) με μεθόδους `save(array $tasks): void` και `load(): array` (JSON σε αρχείο).
3. Γράψε **σκόπιμα** άσχημο κώδικα σε ένα αρχείο: tabs, `{` σε λάθος θέσεις, αχρησιμοποίητα `use`, χωρίς `strict_types`.
4. Εγκατέστησε το PHP CS Fixer με το config της θεωρίας.
5. Τρέξε `--dry-run --diff` και διάβασε τι θα άλλαζε.
6. Τρέξε `fix` και δες το αποτέλεσμα.
7. Πρόσθεσε scripts στο `composer.json`: `"cs": "php-cs-fixer fix --dry-run --diff"` και `"cs:fix": "php-cs-fixer fix"`.
8. **Bonus:** ψάξε στο [mlocati.github.io/php-cs-fixer-configurator](https://mlocati.github.io/php-cs-fixer-configurator/) 2 κανόνες που σου αρέσουν και πρόσθεσέ τους.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 2"`, `git push`.
