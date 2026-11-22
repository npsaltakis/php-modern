# Εβδ. 2 – Σαββατοκύριακο: Value objects με όλα τα νέα 💶

Μια μικρή «βιβλιοθήκη» με value objects, που χρησιμοποιεί ό,τι έμαθες από την 8.0 μέχρι την 8.5 (και την 8.6, αν έκανες τη Μ6).

**Χρόνος:** 1 ώρα.

## Η αποστολή: `week02/weekend/exercise.php`

### 1. `enum Currency: string`
- [ ] `EUR`, `USD`, `GBP`
- [ ] `symbol(): string` (€ $ £) με `match ($this)`
- [ ] `decimals(): int` (2 για όλα, αλλά από μέθοδο, για μελλοντικά νομίσματα)

### 2. `readonly class Money`
- [ ] `int $amount` σε **λεπτά** (ποτέ float για χρήματα!) και `Currency $currency`
- [ ] Static «κατασκευαστές»: `Money::eur(12.50)`, `Money::fromCents(1250, Currency::EUR)`
- [ ] `add()`, `subtract()`, `multiply(int|float $factor)`, με `clone` with και `#[\NoDiscard]`
- [ ] Exception αν τα νομίσματα διαφέρουν
- [ ] `equals(Money $other): bool`
- [ ] Μέθοδος `format(): string` → «12,50 €». (Γιατί όχι virtual property με `get` hook; Δοκίμασέ το: σε `readonly class` τα hooks απαγορεύονται.)

### 3. `final class Email`
- [ ] `public private(set) string $value` με `set` hook (trim, lowercase, έλεγχος)
- [ ] Virtual `domain`
- [ ] `#[\SensitiveParameter]` εκεί που έχει νόημα;

### 4. `Cart`
- [ ] `public private(set) array $items = []`
- [ ] `add(string $name, Money $price, int $qty = 1): void`
- [ ] `total(): Money`: με `array_reduce` ή με `|>`
- [ ] `mostExpensive(): ?array` με `usort` + `array_first`
- [ ] `hasFreeItems(): bool` με `array_any`

### 5. Δοκιμή
Φτιάξε καλάθι με 3 προϊόντα, τύπωσε το σύνολο, και δοκίμασε όλα τα λάθη: άλλο νόμισμα, άκυρο email, αρνητική ποσότητα.

## Για σκέψη
- Γιατί λεπτά (`int`) και όχι `float`; Δοκίμασε `0.1 + 0.2 == 0.3`.
- Πού ήταν πιο βολικό το `readonly` και πού το `private(set)`;

## Κλείσιμο
Τσέκαρε το Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 2 – Σ/Κ"`, `git push`. 🎉 Είσαι ενημερωμένος μέχρι την PHP 8.6!
