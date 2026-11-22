# Εβδ. 1 – Μέρα 1: Setup, `strict_types`, σύγχρονοι τύποι 🐘

Η PHP 8 είναι σχεδόν άλλη γλώσσα σε σχέση με την PHP 5/7: **τύποι παντού**, αυστηρότερα σφάλματα και πολύ λιγότερα «μαγικά». Σήμερα στήνουμε το περιβάλλον και βλέπουμε τους τύπους.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Τρέξιμο
Σε τερματικό WSL (Ubuntu), στον φάκελο του repo:
```bash
ddev start
ddev php -v                              # PHP 8.5.x
ddev php week01/day01/exercise.php       # τρέχει μια άσκηση
```

### 2. `declare(strict_types=1);`
Μπαίνει στην **πρώτη γραμμή** κάθε αρχείου. Χωρίς αυτό η PHP μετατρέπει σιωπηλά τις τιμές (`"5"` → `5`). Με αυτό, λάθος τύπος σημαίνει `TypeError`.
```php
<?php
declare(strict_types=1);

function double(int $n): int
{
    return $n * 2;
}

echo double(5);     // 10
echo double("5");   // TypeError με strict_types, 10 χωρίς
```
✅ **Καλή πρακτική:** `strict_types=1` σε **κάθε** αρχείο. Το βάζουν όλα τα σύγχρονα projects.

### 3. Τύποι παραμέτρων, επιστροφής και properties
| Τύπος | Από | Παράδειγμα |
|---|---|---|
| scalar | 7.0 | `int`, `float`, `string`, `bool` |
| nullable | 7.1 | `?string`: string ή `null` |
| `void` | 7.1 | δεν επιστρέφει τίποτα |
| typed properties | 7.4 | `private int $count = 0;` |
| 🆕 **union** | 8.0 | `int\|string` |
| 🆕 **`mixed`** | 8.0 | οτιδήποτε (απόφυγέ το) |
| 🆕 **`static`** (return) | 8.0 | επιστρέφει την ίδια κλάση (fluent) |
| 🆕 **`never`** | 8.1 | δεν επιστρέφει ποτέ (πάντα `throw` ή `exit`) |
| 🆕 **intersection** | 8.1 | `Countable&Iterator` |

```php
function findUser(int|string $id): ?User { /* ... */ }

function fail(string $message): never
{
    throw new RuntimeException($message);
}
```

### 4. 🆕 8.0: `throw` ως έκφραση
```php
$name = $input['name'] ?? throw new InvalidArgumentException('Λείπει το όνομα');
```

### 5. 🆕 8.0: Αυστηρότερη σύγκριση string ↔ αριθμού
```php
var_dump(0 == "abc");   // PHP 7: true 😱   PHP 8: false
```
✅ **Καλή πρακτική:** πάντα `===` και `!==`.

### 6. Η PHP 8 σκάει πιο εύκολα (και καλά κάνει)
Πολλά warnings έγιναν `TypeError` ή `ValueError`, π.χ. `strlen([])`. Το λάθος το βλέπεις αμέσως και όχι μήνες μετά στην παραγωγή.

## Άσκηση (40')
Φτιάξε το `week01/day01/exercise.php`:

1. `declare(strict_types=1);` στην αρχή.
2. Function `formatPrice(float $amount, string $currency = '€'): string` που επιστρέφει π.χ. `"12.50 €"` (με `number_format`).
3. Function `parseId(int|string $id): int`: αν είναι string, να το μετατρέπει με `(int)`, και αν το αποτέλεσμα είναι `<= 0`, να κάνει `throw new InvalidArgumentException(...)`.
4. Function `findMovie(array $movies, int $id): ?array`: επιστρέφει την ταινία ή `null`.
5. Function `abort(string $msg): never`, που κάνει `throw new RuntimeException($msg)`.
6. Με `??` + `throw`: `$title = findMovie($movies, 99)['title'] ?? throw new ...`. Τύλιξέ το σε `try`/`catch` και τύπωσε το μήνυμα.
7. Κάλεσε το `formatPrice("10")` και δες το `TypeError`. Μετά σβήσε το `strict_types` και δες τη διαφορά. Ξαναβάλ' το!
8. **Bonus:** `var_dump(0 == "a", "1" == "01", "10" == "1e1", 100 == "1e2");`. Εξήγησε στον εαυτό σου κάθε αποτέλεσμα.

Τρέξιμο: `ddev php week01/day01/exercise.php`

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα (κουτάκι παρακάτω) και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 1"`, `git push`.
