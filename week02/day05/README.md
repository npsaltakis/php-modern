# Εβδ. 2 – Μέρα 5: PHP 8.5: pipe `|>`, `clone` with, `#[\NoDiscard]`, `array_first` 🚀

Η έκδοση του Νοεμβρίου 2025, και αυτή που τρέχει το ddev. (Η 8.6 βγήκε τον Νοέμβριο 2026 και έχει δικό της μάθημα αμέσως μετά: Μ6.)

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. 🆕 Pipe operator `|>`
Περνάει την τιμή από αριστερά ως **όρισμα** στο callable δεξιά. Διαβάζεται από πάνω προς τα κάτω, όχι από μέσα προς τα έξω.
```php
// Πριν: από μέσα προς τα έξω 😵
$slug = str_replace(' ', '-', strtolower(trim($title)));

// Τώρα
$slug = $title
    |> trim(...)
    |> strtolower(...)
    |> (fn($s) => str_replace(' ', '-', $s));
```
- Δεξιά μπαίνει callable που δέχεται **μία** παράμετρο. Γι' αυτό είναι ιδανικό το first-class callable `(...)` της εβδ. 1.
- Για functions με περισσότερες παραμέτρους, τις τυλίγεις σε `fn` **μέσα σε παρενθέσεις**.

### 2. 🆕 `clone` with
Αντίγραφο με αλλαγμένα πεδία, **και σε readonly**:
```php
readonly class Money
{
    public function __construct(
        public int $amount,
        public string $currency,
    ) {}

    public function withAmount(int $amount): static
    {
        return clone($this, ['amount' => $amount]);
    }
}
```
Πριν χρειαζόταν `new static(...)` με όλα τα πεδία ξανά. Τώρα τα «withers» είναι μία γραμμή.

### 3. 🆕 `#[\NoDiscard]`
Προειδοποίηση αν κάποιος **αγνοήσει** την τιμή επιστροφής:
```php
#[\NoDiscard('Έλεγξε αν αποθηκεύτηκε')]
function save(Movie $m): bool {}

save($movie);          // ⚠️ Warning: η τιμή επιστροφής αγνοήθηκε
$ok = save($movie);    // ✅
(void) save($movie);   // ✅ «ξέρω τι κάνω, το αγνοώ σκόπιμα»
```
Ταιριάζει τέλεια με τα immutable objects: το `$money->withAmount(5);` χωρίς ανάθεση είναι σχεδόν πάντα bug.

### 4. 🆕 `array_first()` / `array_last()`
```php
array_first([3, 4, 5]);   // 3
array_last([3, 4, 5]);    // 5
array_first([]);          // null
```
Πριν: `reset()` / `end()`, που μετακινούσαν τον εσωτερικό δείκτη, ή `$arr[array_key_first($arr)]`.

### 5. 🆕 URI extension
Ασφαλής ανάλυση URL κατά τα πρότυπα (αντί για το `parse_url`, που έχει παγίδες):
```php
use Uri\Rfc3986\Uri;

$uri = Uri::parse('https://example.com/movies?id=5');
$uri->getHost();   // example.com
$uri->getPath();   // /movies
```
(Υπάρχει και το `Uri\WhatWg\Url`, που ακολουθεί τον τρόπο των browsers.)

### 6. Μικρότερα
- `#[\Override]` και σε **properties**
- `final` στο constructor promotion: `public function __construct(final public string $id)`
- Closures και first-class callables μέσα σε **σταθερές εκφράσεις** (π.χ. προεπιλογές attributes)
- Backtrace και στα fatal errors (π.χ. όταν τελειώνει ο χρόνος εκτέλεσης)

## Άσκηση (40')
Στο `week02/day05/exercise.php`:

1. Με `|>`: function `slugify(string $s): string` (trim → lowercase → κενά σε `-` → αφαίρεση ό,τι δεν είναι `a-z0-9-` με `preg_replace`).
2. Με `|>`: από πίνακα ταινιών βγάλε το string «Creed, Rambo, Rocky» (filter → map τίτλων → sort → implode). Υπόδειξη: κάθε βήμα σε `(fn($x) => ...)`.
3. `readonly class Money` με `withAmount()` και `add(Money $other): static` (με `clone` with). Πέτα exception αν διαφέρει το νόμισμα.
4. Βάλε `#[\NoDiscard]` στο `add()`. Γράψε `$a->add($b);` χωρίς ανάθεση και δες το warning.
5. `array_first` / `array_last` σε πίνακα ταινιών ταξινομημένων κατά rating: η καλύτερη και η χειρότερη.
6. Με `Uri::parse`: από `https://www.themoviedb.org/movie/1366-rocky?language=el` βγάλε host, path και query.
7. Ξαναγράψε το bonus `pipe()` της εβδ. 1 με τον τελεστή `|>`. Ποιο διαβάζεται καλύτερα;
8. **Bonus:** γράψε σε 3 γραμμές τι από τα 8.x θα χρησιμοποιούσες **αύριο** στη δουλειά.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 5"`, `git push`.
