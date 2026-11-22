# Εβδ. 4 – Μέρα 3: SOLID (2): I, D · DRY, KISS, YAGNI ⚖️

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### I: Interface Segregation (Μικρά interfaces)
> Κανείς δεν πρέπει να εξαρτάται από μεθόδους που δεν χρησιμοποιεί.

```php
// ❌ «Χοντρό» interface
interface Storage
{
    public function read(string $key): string;
    public function write(string $key, string $value): void;
    public function delete(string $key): void;
    public function listAll(): array;
    public function backup(): void;
}
// Μια κλάση που μόνο διαβάζει πρέπει να υλοποιήσει και τα 5 (με throw…).

// ✅ Μικρά, συνδυάσιμα
interface Reader { public function read(string $key): string; }
interface Writer { public function write(string $key, string $value): void; }

final class ReportGenerator
{
    public function __construct(private Reader $reader) {}   // ζητάει μόνο ό,τι χρειάζεται
}

final class FileStorage implements Reader, Writer {}
```
💡 Τα καλύτερα interfaces της PHP έχουν **1–3 μεθόδους**: `Countable`, `Stringable`, `ClockInterface`, `LoggerInterface`.

### D: Dependency Inversion
> Ο κώδικας υψηλού επιπέδου (λογική) εξαρτάται από **αφαιρέσεις**, όχι από λεπτομέρειες (MySQL, SMTP, Stripe).

```php
// ❌ Η λογική δεμένη με τη λεπτομέρεια
final class OrderService
{
    public function __construct(private StripeClient $stripe, private PDO $db) {}
}

// ✅ Η λογική ορίζει τι χρειάζεται
interface PaymentGateway { public function charge(Money $amount, string $token): PaymentId; }
interface OrderRepository { public function save(Order $order): void; }

final class OrderService
{
    public function __construct(private PaymentGateway $payments, private OrderRepository $orders) {}
}

final class StripeGateway implements PaymentGateway {}   // η λεπτομέρεια, σε άλλο φάκελο
```
Αυτό κάναμε ήδη με το `TaskStorage` και το `ClockInterface`. Μαζί με το DI (εβδ. 3) είναι **το πιο χρήσιμο** από τα πέντε.

### DRY: Don't Repeat Yourself
Κάθε **γνώση** (κανόνας, τύπος, όριο) σε **ένα** σημείο.
⚠️ DRY αφορά τη γνώση, όχι κώδικα που απλώς **μοιάζει**. Δύο κομμάτια που σήμερα είναι ίδια αλλά αλλάζουν για διαφορετικούς λόγους **δεν** τα ενώνεις. Η λάθος αφαίρεση κοστίζει περισσότερο από λίγη επανάληψη.

### KISS: Keep It Simple
Η απλούστερη λύση που δουλεύει. Ένα `if` είναι καλύτερο από ένα Strategy pattern με 4 κλάσεις, αν υπάρχουν μόνο 2 περιπτώσεις που δεν θα αλλάξουν.

### YAGNI: You Aren't Gonna Need It
Μη φτιάχνεις κάτι «για το μέλλον»: πολλαπλές βάσεις, plugins, ρυθμίσεις που κανείς δεν ζήτησε. Όταν το χρειαστείς, θα ξέρεις **πώς** το χρειάζεσαι.

### Η ισορροπία
Το SOLID είναι εργαλείο, όχι θρησκεία. Ρώτα: «αυτή η αφαίρεση κάνει τον κώδικα **ευκολότερο** στην αλλαγή ή απλώς μεγαλύτερο;»

## Άσκηση (40')
Στο `week04/day03/exercise.php`:

1. **I:** χοντρό interface `Worker` με `work()`, `eat()`, `sleep()`, `attendMeeting()`. Υλοποίησέ το για `Human` και `Robot`. Τι «ψέματα» λέει το `Robot`;
2. Σπάσε το σε `Workable`, `Feedable`, `Restable` και ξαναγράψε τις κλάσεις.
3. **D:** `WeatherReport` που κάνει `file_get_contents('https://api...')` μέσα του. Βγάλε interface `WeatherProvider` με `temperature(string $city): float` και δύο υλοποιήσεις: `FakeWeatherProvider` (σταθερές τιμές) και `OpenMeteoProvider` (πραγματικό API, προαιρετικά).
4. Το `WeatherReport` να δουλεύει **χωρίς internet** με το fake.
5. **DRY:** βρες στον κώδικα της εβδ. 3 (task-tracker) έναν κανόνα που υπάρχει σε 2 σημεία (π.χ. το όριο των 100 χαρακτήρων) και βάλ' τον σε ένα.
6. **YAGNI:** γράψε 3 πράγματα που ήθελες να βάλεις στο task-tracker «για το μέλλον» και δεν χρειάζονται.
7. Αξιολόγησε τον εαυτό σου: πού στον κώδικα της δουλειάς σου έχεις **υπερβολική** αφαίρεση;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 3"`, `git push`.
