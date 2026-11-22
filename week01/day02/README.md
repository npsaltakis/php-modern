# Εβδ. 1 – Μέρα 2: Named arguments, `match`, `?->`, νέες string functions 🎯

Τέσσερα μικρά εργαλεία της PHP 8.0 που θα χρησιμοποιείς καθημερινά.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. 🆕 Named arguments
Δίνεις τα ορίσματα **με το όνομά τους**, με όποια σειρά θες, και παραλείπεις όσα έχουν προεπιλογή.
```php
// Πριν: τι είναι το false, τι το true;
htmlspecialchars($text, ENT_QUOTES, 'UTF-8', false);

// Τώρα: διαβάζεται
htmlspecialchars($text, double_encode: false);

function createUser(string $name, bool $isAdmin = false, bool $sendEmail = true) {}
createUser('Νίκος', sendEmail: false);
```
⚠️ Το όνομα της παραμέτρου γίνεται μέρος του «API» σου: αν το αλλάξεις, σπάνε όσοι το καλούν.

### 2. 🆕 `match`: το καλύτερο `switch`
```php
$label = match ($status) {
    'draft' => 'Πρόχειρο',
    'published', 'live' => 'Δημοσιευμένο',
    default => 'Άγνωστο',
};
```
Διαφορές από το `switch`:
| | `switch` | `match` |
|---|---|---|
| Σύγκριση | `==` (χαλαρή) | `===` (αυστηρή) |
| Επιστρέφει τιμή | όχι | **ναι** |
| `break` | χρειάζεται | δεν υπάρχει |
| Τιμή που δεν καλύπτεται | τίποτα | `UnhandledMatchError` |

Κόλπο με `match (true)` για εύρη:
```php
$grade = match (true) {
    $score >= 90 => 'Άριστα',
    $score >= 50 => 'Πέρασε',
    default => 'Κόπηκε',
};
```

### 3. 🆕 Nullsafe operator `?->`
Όπως το `?.` της JS: αν κάτι στη μέση είναι `null`, όλη η έκφραση δίνει `null` χωρίς σφάλμα.
```php
// Πριν
$country = null;
if ($user !== null && $user->getAddress() !== null) {
    $country = $user->getAddress()->country;
}

// Τώρα
$country = $user?->getAddress()?->country ?? 'Άγνωστη';
```

### 4. 🆕 `str_contains`, `str_starts_with`, `str_ends_with`
```php
str_contains($email, '@');          // αντί για strpos(...) !== false
str_starts_with($url, 'https://');
str_ends_with($file, '.php');
```

### 5. Μπόνους της 8.0
- `$object::class` αντί για `get_class($object)`
- `catch (Exception)` χωρίς μεταβλητή, αν δεν τη χρειάζεσαι
- Trailing comma και στις λίστες παραμέτρων

## Άσκηση (40')
Στο `week01/day02/exercise.php` (με `strict_types`):

1. Function `httpMessage(int $code): string` με `match`: 200 → «OK», 201 → «Created», 301 και 302 → «Redirect», 404 → «Not Found», 500 → «Server Error», αλλιώς «Unknown».
2. Function `ageGroup(int $age): string` με `match (true)`: <13 παιδί, <18 έφηβος, <65 ενήλικας, αλλιώς senior.
3. Τι γίνεται αν αφαιρέσεις το `default` και δώσεις άγνωστη τιμή; Πιάσε το `UnhandledMatchError` με `try`/`catch`.
4. Function `makeSlug(string $text, string $separator = '-', bool $lowercase = true): string`. Κάλεσέ τη με `lowercase: false` χωρίς να δώσεις `separator`.
5. Φτιάξε δύο μικρές κλάσεις `User` (με `?Address $address`) και `Address` (με `string $city`). Τύπωσε `$user?->address?->city ?? 'Χωρίς πόλη'` για χρήστη με και χωρίς διεύθυνση.
6. Function `validateUrl(string $url): bool`, που ελέγχει ότι ξεκινά με `https://` και δεν τελειώνει σε `.exe`.
7. Τύπωσε `$user::class`.
8. **Bonus:** ξαναγράψε ένα `switch` από παλιό δικό σου κώδικα σε `match`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 2"`, `git push`.
