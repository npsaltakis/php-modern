# Εβδ. 1 – Μέρα 5: Closures, `fn`, first-class callables, attributes ⚡

Functions ως τιμές, και «ετικέτες» πάνω στον κώδικα.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Closure (ανώνυμη function), με `use`
```php
$min = 7.0;
$good = array_filter($movies, function (Movie $m) use ($min): bool {
    return $m->rating >= $min;
});
```
Το `use ($min)` φέρνει μέσα την εξωτερική μεταβλητή (αντίγραφο).

### 2. Arrow function `fn` (7.4)
Μία έκφραση, χωρίς `return`, και βλέπει **αυτόματα** τις εξωτερικές μεταβλητές:
```php
$good = array_filter($movies, fn(Movie $m): bool => $m->rating >= $min);
$titles = array_map(fn(Movie $m) => $m->title, $movies);
```

### 3. 🆕 8.1: First-class callable syntax `(...)`
Μετατρέπει οποιαδήποτε function ή μέθοδο σε `Closure`:
```php
$upper = strtoupper(...);
$upper('rocky');                         // 'ROCKY'

array_map(strtoupper(...), $names);
array_map($this->format(...), $items);   // μέθοδος του object
array_map(Movie::fromArray(...), $rows); // static μέθοδος
```
Πριν γράφαμε `'strtoupper'` ή `[$this, 'format']` ως strings και πίνακες. Αυτά δεν τα ελέγχει κανείς, το `(...)` ελέγχεται.

### 4. Χρήσιμες array functions (ξεσκόνισμα)
```php
array_map(fn($x) => $x * 2, $nums);          // μετατροπή
array_filter($nums, fn($x) => $x > 0);       // ⚠️ κρατάει τα κλειδιά, βάλε array_values()
array_reduce($nums, fn($acc, $x) => $acc + $x, 0);
usort($movies, fn($a, $b) => $b->rating <=> $a->rating);   // <=> spaceship
array_column($rows, 'title', 'id');          // [id => title]
```
🆕 8.1: `array_is_list($arr)` ελέγχει αν τα κλειδιά είναι 0, 1, 2…
🆕 8.1: spread και με string κλειδιά: `[...$defaults, ...$options]`

### 5. 🆕 8.0: Attributes `#[...]`
Μεταδεδομένα πάνω σε κλάσεις, μεθόδους και παραμέτρους. Αντικατέστησαν τα σχόλια `/** @Route(...) */`.
```php
#[Route('/movies/{id}', methods: ['GET'])]
public function show(int $id): Response {}
```
Μόνα τους δεν κάνουν τίποτα: τα διαβάζει ένα framework (Symfony, εβδ. 6) ή η ίδια η PHP (`#[\Override]`, `#[\Deprecated]`, εβδ. 2). Τα διαβάζεις κι εσύ με Reflection:
```php
#[Attribute]
final class Label
{
    public function __construct(public string $text) {}
}

$attrs = (new ReflectionClass(Movie::class))->getAttributes(Label::class);
echo $attrs[0]->newInstance()->text;
```

## Άσκηση (40')
Στο `week01/day05/exercise.php` (βάλε τις κλάσεις `Movie` / `Genre` από τις προηγούμενες μέρες):

1. Με `array_map` + `fn`: πίνακας με τους τίτλους.
2. Με `array_filter` + `fn`: ταινίες με rating ≥ `$min`. Πέρασε το αποτέλεσμα από `array_values`.
3. Με `usort` + `<=>`: ταξινόμηση κατά rating, φθίνουσα.
4. Με `array_reduce`: μέσος όρος rating.
5. `$shout = strtoupper(...)` και `array_map($shout, $titles)`.
6. Static μέθοδος `Movie::fromArray(array $row): self` και `array_map(Movie::fromArray(...), $rows)` για να φτιάξεις ταινίες από πίνακες.
7. Δικό σου attribute `#[Label('Ταινία')]` πάνω στην κλάση `Movie`. Διάβασέ το με Reflection και τύπωσέ το.
8. **Bonus:** function `pipe(callable ...$fns): Closure` που τρέχει τις functions με τη σειρά: `pipe(trim(...), strtolower(...), ucfirst(...))('  rOCKY ')` → `'Rocky'`. (Την 8.5 θα δεις ότι υπάρχει πια τελεστής γι' αυτό.)

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 5"`, `git push`.
