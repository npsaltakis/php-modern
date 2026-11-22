# Εβδ. 1 – Μέρα 4: Enums 🏷️

🆕 **PHP 8.1.** Τέλος οι σταθερές `const STATUS_DRAFT = 1;` και τα «μαγικά» strings.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Το πρόβλημα
```php
function setStatus(string $status) {}
setStatus('pubilshed');   // typo: κανείς δεν το καταλαβαίνει
```

### 2. Pure enum
```php
enum Status
{
    case Draft;
    case Published;
    case Archived;
}

function setStatus(Status $status) {}
setStatus(Status::Published);   // ✅ τα typos τα πιάνει ο editor και η PHP
```
Τα cases είναι **objects** (singletons): `Status::Draft === Status::Draft` δίνει `true`.

### 3. Backed enum: με τιμή `string` ή `int`
Για αποθήκευση σε βάση ή JSON:
```php
enum Status: string
{
    case Draft = 'draft';
    case Published = 'published';
}

Status::Published->value;          // 'published'
Status::Published->name;           // 'Published'
Status::from('draft');             // Status::Draft
Status::from('xyz');               // ❌ ValueError
Status::tryFrom('xyz');            // null
Status::cases();                   // [Status::Draft, Status::Published]
```

### 4. Μέθοδοι, interfaces, σταθερές
```php
enum Status: string
{
    case Draft = 'draft';
    case Published = 'published';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Πρόχειρο',
            self::Published => 'Δημοσιευμένο',
        };
    }

    public function isVisible(): bool
    {
        return $this === self::Published;
    }

    public static function default(): self
    {
        return self::Draft;
    }
}

echo Status::Draft->label();   // Πρόχειρο
```
💡 Το `match ($this)` χωρίς `default` είναι εξαιρετικό: αν προσθέσεις νέο case και ξεχάσεις να το καλύψεις, σκάει αμέσως (και το PHPStan σού το λέει πριν τρέξεις).

Ένα enum μπορεί να κάνει `implements` interface, αλλά **δεν** έχει properties ή state και δεν κάνει `extends`.

### 5. Πότε enum
- ✅ Κλειστή λίστα τιμών: status, ρόλοι, τύποι πληρωμής, μέρες, μεγέθη.
- ❌ Λίστα που αλλάζει από διαχειριστή (κατηγορίες προϊόντων): αυτή πάει στη βάση.

## Άσκηση (40')
Στο `week01/day04/exercise.php`:

1. Backed enum `Genre: string` με `Action`, `Drama`, `Comedy`, `SciFi` (τιμές `'action'` κ.λπ.).
2. Μέθοδος `label(): string` με ελληνικά ονόματα (με `match`).
3. Μέθοδος `emoji(): string` (💥 🎭 😂 🚀).
4. Τύπωσε όλα τα είδη με `Genre::cases()`: «🚀 Επιστημονική φαντασία (scifi)».
5. `Genre::from('drama')` και `Genre::tryFrom('horror') ?? Genre::Drama`.
6. Κλάση `Movie` (readonly, από χτες) με πεδίο `Genre $genre`. Φτιάξε 4 ταινίες και φίλτραρε με `array_filter` όσες είναι `Genre::Action`.
7. Pure enum `Suit` (♠ ♥ ♦ ♣) με μέθοδο `color(): string` (κόκκινο / μαύρο).
8. **Bonus:** πρόσθεσε στο `Genre` ένα νέο case `Horror` **χωρίς** να ενημερώσεις το `label()`. Τι γίνεται όταν το καλέσεις; Γιατί αυτό είναι καλό;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 4"`, `git push`.
