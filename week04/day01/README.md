# Εβδ. 4 – Μέρα 1: Clean code: ονόματα, μικρές functions, early return, DTOs 🧹

Κώδικας γράφεται μία φορά και διαβάζεται εκατό. Σήμερα: πώς τον κάνεις να διαβάζεται.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Ονόματα που εξηγούν
```php
// ❌
$d = 86400;
function proc($a, $f) {}
$data = getData();

// ✅
$secondsPerDay = 86400;
function sendInvoice(Invoice $invoice, bool $includePdf) {}
$unpaidInvoices = $repository->findUnpaid();
```
- Οι **μέθοδοι** είναι ρήματα (`calculateTotal`), οι **κλάσεις** ουσιαστικά (`InvoiceSender`)
- Τα booleans είναι ερωτήσεις: `isActive`, `hasDiscount`, `canEdit`
- Όχι συντομογραφίες (`$usr`, `$tmp2`), όχι «Manager», «Helper», «Util» (δεν λένε τίποτα)

### 2. Early return: όχι «βέλος»
```php
// ❌ Το βέλος
function discount(?User $user, Cart $cart): float
{
    if ($user !== null) {
        if ($user->isActive()) {
            if ($cart->total() > 100) {
                return 0.1;
            }
        }
    }
    return 0;
}

// ✅ Guard clauses: βγες νωρίς
function discount(?User $user, Cart $cart): float
{
    if ($user === null || !$user->isActive()) {
        return 0;
    }

    return $cart->total() > 100 ? 0.1 : 0;
}
```
Ο κανόνας: σπάνια χρειάζεσαι `else` μετά από `return`.

### 3. Μικρές functions, ένα επίπεδο αφαίρεσης
```php
public function register(array $input): User
{
    $data = $this->validate($input);
    $user = $this->createUser($data);
    $this->sendWelcomeEmail($user);

    return $user;
}
```
Διαβάζεται σαν περίληψη. Οι λεπτομέρειες είναι στις μικρές μεθόδους.

### 4. Όχι boolean flags στις παραμέτρους
```php
// ❌ Τι είναι το true;
$report->generate(true);

// ✅ Δύο μέθοδοι, ή enum
$report->generatePdf();
$report->generate(Format::Pdf);
```

### 5. ✅ DTOs αντί για «τσάντες» arrays
```php
// ❌ Ποια κλειδιά έχει; Τι τύπους; Κανείς δεν ξέρει.
function createOrder(array $data) { $data['customr_email']; /* typo, null */ }

// ✅
final readonly class CreateOrder
{
    public function __construct(
        public string $customerEmail,
        /** @var list<OrderLine> */
        public array $lines,
        public ?string $couponCode = null,
    ) {}
}

function createOrder(CreateOrder $command) {}
```
Arrays χρησιμοποιούμε για **λίστες ιδίων πραγμάτων**, όχι για δομές με κλειδιά.

### 6. Magic numbers και strings → σταθερές ή enums
```php
if ($user->role === 'adm' && $attempts > 3) {}             // ❌
if ($user->role === Role::Admin && $attempts > self::MAX_ATTEMPTS) {}   // ✅
```

### 7. Σχόλια: το **γιατί**, όχι το **τι**
```php
// ❌ αυξάνει το i κατά 1
$i++;

// ✅ Το API της τράπεζας μετράει τους μήνες από το 0
$month = $date->month - 1;
```

## Άσκηση (40')
Στο `week04/day01/exercise.php` υπάρχει ο παρακάτω «κακός» κώδικας. Αντέγραψέ τον και κάνε refactor:
```php
function calc($u, $items, $f) {
    $t = 0;
    if ($u != null) {
        if ($u['type'] == 2) {
            foreach ($items as $i) {
                if ($i['q'] > 0) {
                    $t = $t + $i['p'] * $i['q'];
                }
            }
            if ($t > 50) {
                $t = $t * 0.9;
            }
            if ($f) {
                $t = $t + 3.5;
            }
        } else {
            foreach ($items as $i) {
                $t = $t + $i['p'] * $i['q'];
            }
            if ($f) { $t = $t + 3.5; }
        }
    }
    return $t;
}
echo calc(['type' => 2], [['p' => 20, 'q' => 2], ['p' => 15, 'q' => 1]], true);
```
1. Τι κάνει; Γράψε το σε **μία** πρόταση.
2. Ονόματα: `$u`, `$t`, `$f`, `$i`, `'q'`, `'p'`, και ο τύπος `2`.
3. `enum CustomerType` αντί για `2`.
4. DTOs: `Customer`, `CartLine` (readonly).
5. Guard clause για `$u == null`.
6. Βγάλε τον διπλό κώδικα σε μεθόδους: `subtotal()`, `applyMemberDiscount()`, `shipping()`.
7. Το `$f` (boolean flag) γίνεται `enum Delivery { Pickup, Courier }`.
8. Σταθερές για το `50`, το `0.9` και το `3.5`.
9. **Έλεγχος:** το αποτέλεσμα πρέπει να είναι ίδιο με πριν (53: 55 × 0,9 + 3,5). Γράψε `assert()` που το επιβεβαιώνει.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 1"`, `git push`.
