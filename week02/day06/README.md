# Εβδ. 2 – Μέρα 6 (extra): PHP 8.6: partial application `?`, `clamp()`, `SortDirection`, `Duration` 🆕

Η νεότερη έκδοση (19 Νοεμβρίου 2026). Ένα επιπλέον μάθημα, για να είσαι πραγματικά ενημερωμένος.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Τρέξιμο με PHP 8.6
Το ddev έχει ήδη και την 8.6 δίπλα στην 8.5:
```bash
ddev exec php8.6 week02/day06/exercise.php
```
(Ή με Docker: `docker run --rm -v "$PWD":/app -w /app php:8.6-cli php week02/day06/exercise.php`.)

## Θεωρία (20')

### 1. 🆕 Partial Function Application (PFA)
Καλείς μια function με **μερικά** ορίσματα, και βάζεις `?` εκεί που λείπει κάτι. Η PHP **δεν** την εκτελεί, αλλά σου δίνει ένα `Closure` που περιμένει τα υπόλοιπα.
```php
// Πριν: ολόκληρο fn μόνο για να «κλειδώσεις» δύο ορίσματα
$supported = array_filter($versions, fn($v) => version_compare($v, '8.6', '>='));

// Τώρα
$supported = array_filter($versions, version_compare(?, '8.6', '>='));
```
Έτσι φτιάχνεις «προρυθμισμένες» functions:
```php
function price(float $amount, float $rate, string $currency = '€'): string
{
    return number_format($amount * (1 + $rate), 2, ',', '.') . " $currency";
}

$withVat = price(?, 0.24);
echo $withVat(10);                                    // 12,40 €

$inUsd = price(currency: '$', rate: 0.0, amount: ?);  // και με named arguments
echo $inUsd(5);                                       // 5,00 $
```
- `?`: ένα όρισμα που λείπει
- `...`: «όλα τα υπόλοιπα», π.χ. `implode(', ', ...)`

Ταιριάζει τέλεια με το **pipe της 8.5**. Πριν χρειαζόσουν `(fn($s) => str_replace(' ', '-', $s))`, ενώ τώρα:
```php
$slug = $title
    |> trim(...)
    |> str_replace(' ', '-', ?)
    |> strtolower(...);
```
💡 Και γρηγορότερο: η 8.6 μετατρέπει callbacks με `(...)` ή `?` μέσα σε `array_map()` σε απλό βρόχο.

### 2. 🆕 `clamp()`
Κρατάει μια τιμή μέσα σε ένα εύρος:
```php
clamp(150, 0, 100);              // 100   (πριν: max(0, min(150, 100)))
clamp(-5, min: 0, max: 100);     // 0
clamp('m', 'a', 'f');            // 'f': δουλεύει με ό,τι συγκρίνεται
```

### 3. 🆕 `SortDirection` enum
Ένα ενσωματωμένο enum με `Ascending` / `Descending`, αντί για `SORT_ASC`, `'desc'`, `true`…
```php
public function orderBy(string $column, SortDirection $direction = SortDirection::Ascending): static
{
    $this->orderBy[] = $column . ' ' . match ($direction) {
        SortDirection::Ascending => 'ASC',
        SortDirection::Descending => 'DESC',
    };

    return $this;
}

$qb->orderBy('rating', SortDirection::Descending);
$qb->orderBy('rating', SORT_DESC);   // ❌ TypeError, αμέσως, στην κλήση
```
Θυμάσαι την εβδ. 1 (enums αντί για «μαγικές» τιμές); Τώρα το κάνει και η ίδια η γλώσσα.

### 4. 🆕 `Time\Duration`
Χρονικά διαστήματα με ακρίβεια νανοδευτερολέπτου, ανεξάρτητα από ημερομηνίες και ζώνες ώρας. Τέλος στο «αυτό το `30000000` ήταν micro ή milli;».
```php
use Time\Duration;

$timeout = Duration::fromSeconds(1)->add(Duration::fromMilliseconds(100)->multiplyBy(4));
echo $timeout->seconds;       // 1
echo $timeout->nanoseconds;   // 400000000

// Συγκρίνονται, οπότε δουλεύουν τα min(), max() και clamp()
$wait = clamp($timeout, min: Duration::fromSeconds(2), max: Duration::fromMinutes(1));
```

### 5. 🆕 Default τιμές σε `readonly`
```php
interface Rule
{
    public string $parser { get; }
}

final readonly class SlugRule implements Rule
{
    public string $parser = SlugParser::class;   // πριν: χρειαζόταν constructor μόνο γι' αυτό
}
```
Η default τιμή μετράει ως η «μία» ανάθεση, οπότε ο constructor δεν μπορεί να την αλλάξει.

### 6. 🆕 Exceptions στα streams
```php
$ctx = stream_context_create(['stream' => ['error_mode' => StreamErrorMode::Exception]]);

try {
    $json = file_get_contents('/etc/app/config.json', context: $ctx);
} catch (StreamException $e) {
    foreach ($e->getErrors() as $error) {
        echo $error->code->name;   // π.χ. OpenFailed (enum StreamErrorCode)
    }
}
```
Τέλος στο `@file_get_contents()` + `error_get_last()`.

### 7. Μικρότερα, αλλά χρήσιμα
- `#[\Override]` και σε **σταθερές** και enum cases
- DocComments σε κάθε **παράμετρο** (`/** Όροι αναζήτησης */ string $query`), που διαβάζονται με Reflection
- `ReflectionProperty::isReadable()` / `isWritable()`, που λαμβάνουν υπόψη readonly, `private(set)` και hooks
- 🔐 **Sessions ασφαλέστερα από προεπιλογή:** `use_strict_mode` και `cookie_httponly` ενεργά, και `SameSite=Lax`. Θυμάσαι την εβδ. 5, Μ2; Τώρα είναι default.

### 8. ⚠️ Τι αλλάζει (deprecations)
- `return` μέσα σε `finally` (κατάπινε σιωπηλά exceptions!)
- `is_double()`, `is_long()`, `is_integer()` → `is_float()`, `is_int()`
- `mb_ereg()`, `mb_split()` → `preg_*` με το modifier `u`
- `spl_object_hash()` → `spl_object_id()`
- Το `trim()` κόβει πλέον και το form feed (`\f`)
- **Eshops:** με το `SameSite=Lax`, η επιστροφή από τράπεζα / payment gateway με POST από άλλο domain μπορεί να «χάσει» το session. Δοκίμασέ το πριν το ανακαλύψει πελάτης!

## Άσκηση (40')
Στο `week02/day06/exercise.php` (τρέξιμο με `ddev exec php8.6 ...`):

1. Με PFA: από `['8.1', '8.4', '8.5', '8.6']` κράτα όσες είναι ≥ 8.4, με `version_compare(?, ...)`.
2. Function `price()` όπως στη θεωρία. Φτιάξε `$withVat`, `$withReducedVat` (13%) και `$inUsd` με PFA. Τύπωσε 3 τιμές με τον καθένα.
3. Ξαναγράψε το `slugify()` της Μ5 με pipe + PFA, χωρίς κανένα `fn`.
4. `clamp()`: function `rating(float $r): float` που κρατά το 0–10. Δοκίμασε τα -3, 7.5 και 42.
5. `SortDirection`: ξαναγράψε την ταξινόμηση ταινιών (εβδ. 1) με `sortMovies(array $movies, SortDirection $dir)`. Δοκίμασε να περάσεις `SORT_DESC` και πιάσε το `TypeError`.
6. `Duration`: function `backoff(int $attempt): Duration` (1s + 200ms × 2^attempt, το πολύ 10s, με `clamp`). Τύπωσε τις τιμές για attempt 0–6.
7. `readonly class Config` με default τιμές (`timeout = 30`, `retries = 3`). Δοκίμασε να τις αλλάξεις.
8. `file_get_contents()` σε αρχείο που δεν υπάρχει, με `StreamErrorMode::Exception`. Τύπωσε το `code->name`.
9. **Bonus:** γράψε μια function με `return` μέσα σε `finally` που «τρώει» ένα exception, και δες το deprecation. Γιατί ήταν επικίνδυνο;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 6: PHP 8.6"`, `git push`.
