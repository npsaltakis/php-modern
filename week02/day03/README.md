# Εβδ. 2 – Μέρα 3: PHP 8.4: property hooks, asymmetric visibility 🪝

Η μεγαλύτερη αλλαγή στις κλάσεις μετά την 8.0: **τέλος στους getters / setters που απλώς περνάνε την τιμή**.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Το πρόβλημα
```php
class User
{
    private string $email;

    public function getEmail(): string { return $this->email; }

    public function setEmail(string $email): void
    {
        $this->email = strtolower(trim($email));
    }
}
```
Γράφεις πολύ κώδικα, και κάθε χρήση είναι `$u->getEmail()` αντί για `$u->email`.

### 2. 🆕 Property hooks: `set`
Λογική **πάνω στο property**:
```php
class User
{
    public string $email {
        set(string $value) {
            if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('Άκυρο email');
            }
            $this->email = strtolower(trim($value));
        }
    }
}

$u = new User();
$u->email = '  Nikos@Example.com ';
echo $u->email;   // nikos@example.com
```

### 3. 🆕 `get` hook και virtual properties
Property που **υπολογίζεται** και δεν αποθηκεύεται:
```php
class Person
{
    public function __construct(
        public string $first,
        public string $last,
    ) {}

    public string $fullName {
        get => "{$this->first} {$this->last}";
    }
}

echo $person->fullName;
```
Ένα property με μόνο `get` (που δεν χρησιμοποιεί το `$this->fullName`) είναι **virtual**: δεν πιάνει μνήμη και δεν γράφεται.

Τα hooks μπαίνουν και σε **interfaces**:
```php
interface HasName
{
    public string $name { get; }
}
```

### 4. 🆕 Asymmetric visibility
Διαφορετική ορατότητα για **διάβασμα** και για **γράψιμο**:
```php
class Counter
{
    public private(set) int $count = 0;

    public function increment(): void
    {
        $this->count++;   // ✅ μέσα στην κλάση
    }
}

$c = new Counter();
echo $c->count;   // ✅ διαβάζεται απ' έξω
$c->count = 10;   // ❌ Error: Cannot modify private(set) property
```
Με promotion:
```php
public function __construct(
    public private(set) string $id,
) {}
```
`readonly` ή `private(set)`; Το `readonly` γράφεται **μία φορά**. Το `private(set)` αλλάζει όσες φορές θες, αλλά μόνο από μέσα. (`protected(set)`: και από τις υποκλάσεις.)

⚠️ **Hooks και `readonly` δεν συνδυάζονται:** `Fatal error: Hooked properties cannot be readonly`. Σε `readonly class` δεν μπαίνει ούτε virtual property. Εκεί χρησιμοποιείς απλή μέθοδο, π.χ. `format()`.

### 5. Πότε τι
| Θέλω | Χρησιμοποιώ |
|---|---|
| Ποτέ αλλαγή μετά τη δημιουργία | `public readonly` |
| Αλλάζει μόνο από μέσα | `public private(set)` |
| Έλεγχος / μετατροπή στο γράψιμο | `set` hook |
| Υπολογισμένη τιμή | `get` hook (virtual) |

## Άσκηση (40')
Στο `week02/day03/exercise.php`:

1. Κλάση `Product` με `public string $name` και `set` hook που κάνει `trim` και `ucfirst`, και πετάει exception αν μείνει κενό.
2. `public float $price` με `set` hook: όχι αρνητικό, στρογγυλεμένο σε 2 δεκαδικά.
3. Virtual `public float $priceWithVat { get => ... }` (ΦΠΑ 24%).
4. Virtual `public string $label` που επιστρέφει «Όνομα — 12,40 €» (με `number_format($x, 2, ',', '.')`).
5. Κλάση `BankAccount` με `public private(set) float $balance = 0` και μεθόδους `deposit()` / `withdraw()` με ελέγχους. Δοκίμασε `$acc->balance = 1000000` απ' έξω.
6. Interface `HasLabel` με `public string $label { get; }`, και κάνε το `Product` να το υλοποιεί.
7. Σύγκρινε: γράψε την ίδια `Product` «παλιά», με getters / setters. Πόσες γραμμές γλίτωσες;
8. **Bonus:** `public private(set) array $tags = []` με μέθοδο `addTag()`. Τι γίνεται αν απ' έξω γράψεις `$p->tags[] = 'x'`;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 3"`, `git push`.
