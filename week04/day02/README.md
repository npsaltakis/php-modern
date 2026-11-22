# Εβδ. 4 – Μέρα 2: SOLID (1): S, O, L 🏛️

Πέντε αρχές για κώδικα που αλλάζει χωρίς να σπάει. Σήμερα οι τρεις πρώτες.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### S: Single Responsibility (Μία ευθύνη)
> Μια κλάση πρέπει να έχει **έναν λόγο να αλλάξει**.

```php
// ❌ Κάνει τα πάντα
final class InvoiceService
{
    public function process(Invoice $i): void
    {
        // υπολογίζει σύνολα, ΦΠΑ
        // φτιάχνει PDF
        // στέλνει email
        // γράφει στη βάση
    }
}
```
Αλλάζει αν αλλάξει ο ΦΠΑ, το σχέδιο του PDF, ο mail server ή η βάση: 4 λόγοι!
```php
// ✅
final class InvoiceCalculator {}     // σύνολα, ΦΠΑ
final class InvoicePdfRenderer {}    // PDF
final class InvoiceMailer {}         // email
interface InvoiceRepository {}       // αποθήκευση

final class ProcessInvoice           // ο «μαέστρος»: μόνο συντονίζει
{
    public function __construct(
        private InvoiceCalculator $calculator,
        private InvoicePdfRenderer $pdf,
        private InvoiceMailer $mailer,
        private InvoiceRepository $invoices,
    ) {}
}
```
🔎 **Σημάδια:** ονόματα σαν `...Manager`, μέθοδοι με «and» (`validateAndSave`), πολλά `use` από άσχετα μεταξύ τους πράγματα.

### O: Open / Closed (Ανοιχτή σε επέκταση, κλειστή σε τροποποίηση)
> Προσθέτεις συμπεριφορά **με νέο κώδικα**, όχι αλλάζοντας τον παλιό.

```php
// ❌ Κάθε νέος τρόπος πληρωμής = αλλαγή εδώ
public function fee(string $method, int $amount): int
{
    return match ($method) {
        'card' => (int) ($amount * 0.015),
        'paypal' => (int) ($amount * 0.034) + 35,
        'bank' => 0,
    };
}
```
```php
// ✅ Νέος τρόπος = νέα κλάση
interface PaymentMethod
{
    public function fee(int $amount): int;
}

final class Card implements PaymentMethod
{
    public function fee(int $amount): int
    {
        return (int) ($amount * 0.015);
    }
}

final class Checkout
{
    public function total(int $amount, PaymentMethod $method): int
    {
        return $amount + $method->fee($amount);
    }
}
```
💡 Όχι υπερβολές: ένα `match` σε **enum** που δεν αλλάζει συχνά είναι μια χαρά. Το OCP αξίζει όταν οι παραλλαγές **μεγαλώνουν**.

### L: Liskov Substitution
> Μια υλοποίηση πρέπει να μπορεί να **αντικαταστήσει** τον «γονιό» της χωρίς εκπλήξεις.

```php
// ❌ Το κλασικό: ορθογώνιο / τετράγωνο
class Rectangle
{
    public function setWidth(int $w): void { $this->width = $w; }
    public function setHeight(int $h): void { $this->height = $h; }
}

class Square extends Rectangle
{
    public function setWidth(int $w): void
    {
        $this->width = $w;
        $this->height = $w;   // 😱 αλλάζει και το ύψος
    }
}
// Κώδικας που κάνει setWidth(5) και setHeight(4) περιμένει εμβαδόν 20 και παίρνει 16.
```
Παραβιάσεις που βλέπεις συχνά:
- Μέθοδος του interface που στην υλοποίηση κάνει `throw new Exception('Not supported')`
- Υλοποίηση που ζητάει **περισσότερα** (στενότερους τύπους παραμέτρων) ή δίνει **λιγότερα** (γενικότερη επιστροφή)
- Το `ReadOnlyStorage implements Storage` με `save()` που δεν κάνει τίποτα

✅ Η λύση είναι συνήθως: μικρότερα interfaces (αύριο: I) και immutable values.

## Άσκηση (40')
Στο `week04/day02/exercise.php`:

1. **S:** γράψε μια «θεόκλαση» `UserManager` με `register()` που ελέγχει τα δεδομένα, κάνει hash τον κωδικό, «αποθηκεύει» (σε array) και «στέλνει» email (echo). Μετά χώρισέ την σε `UserValidator`, `PasswordHasher`, `UserRepository` (interface + InMemory), `WelcomeMailer` και `RegisterUser`.
2. Γράψε ποιος είναι ο **ένας** λόγος αλλαγής για κάθε κλάση.
3. **O:** σύστημα εκπτώσεων με interface `DiscountRule` (`appliesTo(Cart): bool`, `amount(Cart): int`) και κανόνες `OverHundred`, `BlackFriday`, `FirstOrder`. Η `Cart` εφαρμόζει τον μεγαλύτερο.
4. Πρόσθεσε νέο κανόνα `StudentDiscount` **χωρίς** να αλλάξεις καμία υπάρχουσα κλάση.
5. **L:** γράψε το παράδειγμα Rectangle / Square και ένα `assert` που αποτυγχάνει.
6. Διόρθωσέ το: interface `Shape` με `area()`, και `Rectangle` / `Square` ως ξεχωριστές `final readonly` κλάσεις.
7. Βρες σε κώδικα της δουλειάς σου μια κλάση που παραβιάζει το S και σημείωσε σε τι θα τη χώριζες.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 2"`, `git push`.
