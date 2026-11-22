# Εβδ. 2 – Μέρα 4: PHP 8.4: `array_find` & co, `new` χωρίς παρενθέσεις, `#[\Deprecated]` 🧰

Τα μικρά εργαλεία της 8.4 που κάνουν τον κώδικα πιο καθαρό.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. 🆕 `array_find`, `array_find_key`, `array_any`, `array_all`
Επιτέλους, όπως τα `find` / `some` / `every` της JS:
```php
$nums = [1, 5, 8, 12];

array_find($nums, fn($n) => $n > 6);       // 8 (ή null αν δεν βρει)
array_find_key($nums, fn($n) => $n > 6);   // 2
array_any($nums, fn($n) => $n > 10);       // true
array_all($nums, fn($n) => $n > 0);        // true
```
Πριν γράφαμε `foreach` + `break`, ή `array_filter` + `reset` (που έψαχνε όλο τον πίνακα).

Το callback παίρνει και το **κλειδί** ως δεύτερη παράμετρο: `fn($value, $key) => ...`.

### 2. 🆕 `new` χωρίς παρενθέσεις
```php
// Πριν
$name = (new ReflectionClass($obj))->getShortName();

// Τώρα
$name = new ReflectionClass($obj)->getShortName();
$total = new Cart()->add($item)->total();
```

### 3. 🆕 `#[\Deprecated]`
Σημαδεύεις δικές σου functions και μεθόδους ως παρωχημένες. Η PHP βγάζει `E_USER_DEPRECATED` όταν καλούνται, και τα IDE τις διαγράφουν.
```php
class Mailer
{
    #[\Deprecated(message: 'Χρησιμοποίησε send()', since: '2.0')]
    public function sendMail(string $to): void
    {
        $this->send($to);
    }

    public function send(string $to): void {}
}
```

### 4. 🆕 Deprecated: implicit nullable
```php
function f(User $u = null) {}    // ⚠️ Deprecated στην 8.4
function f(?User $u = null) {}   // ✅ γράψε ρητά το ?
```

### 5. 🆕 Strings και άλλα
- `mb_trim()`, `mb_ltrim()`, `mb_rtrim()`, `mb_ucfirst()`, `mb_lcfirst()`: σωστά με ελληνικά
- `BcMath\Number`: αριθμοί ακριβείας **με τελεστές** (`$a + $b`). Ιδανικό για χρήματα.
- Νέο DOM με σωστό **HTML5** parser: `Dom\HTMLDocument::createFromString($html)`
- `request_parse_body()`: διάβασμα φορμών και από `PUT` / `PATCH`
- **Lazy objects**: objects που δημιουργούνται μόνο όταν χρησιμοποιηθούν. Τα αξιοποιούν τα frameworks (Symfony, Doctrine), εσύ σπάνια άμεσα.

```php
use BcMath\Number;

$total = new Number('0.1') + new Number('0.2');
echo $total;   // 0.3 (με float: 0.30000000000000004)
```

## Άσκηση (40')
Στο `week02/day04/exercise.php` (με τις κλάσεις `Movie` / `Genre` της εβδ. 1):

1. `array_find`: η πρώτη ταινία μετά το 2000.
2. `array_find_key`: σε ποια θέση είναι το «Creed».
3. `array_any`: υπάρχει ταινία με rating < 5;
4. `array_all`: είναι όλες μετά το 1970;
5. `array_find` σε πίνακα `['rocky' => 1976, 'creed' => 2015]` με callback που χρησιμοποιεί **το κλειδί**.
6. Ξαναγράψε σε μία γραμμή, με `new` χωρίς παρενθέσεις: `(new DateTimeImmutable('2026-01-01'))->format('d/m/Y')`.
7. Παλιά μέθοδος `getTitle()` με `#[\Deprecated]` που καλεί το property. Κάλεσέ τη και δες το μήνυμα.
8. `mb_ucfirst('ελλάδα')` vs `ucfirst('ελλάδα')`, και `mb_trim()` σε string με ελληνικά κενά.
9. **Bonus:** με `BcMath\Number`, άθροισε 0.1 δέκα φορές. Σύγκρινε με float και με `==`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 4"`, `git push`.
