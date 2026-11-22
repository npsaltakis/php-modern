# Εβδ. 3 – Μέρα 5: Dependency injection και container 💉

Η ιδέα πίσω από όλα τα σύγχρονα frameworks. Αν την καταλάβεις, το Symfony γίνεται πολύ πιο απλό.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Το πρόβλημα: η κλάση φτιάχνει μόνη της ό,τι χρειάζεται
```php
final class TaskService
{
    public function complete(int $id): void
    {
        $storage = new JsonStorage('/var/data/tasks.json');   // ❌ καρφωτό
        $mailer = new SmtpMailer('smtp.gmail.com', 'pass');    // ❌ καρφωτό
        // ...
        $task->completedAt = new DateTimeImmutable();          // ❌ «τώρα» που δεν ελέγχεται
    }
}
```
Δεν αλλάζει storage, δεν γίνεται test (θα στέλνει πραγματικά emails!), και το «τώρα» δεν το ελέγχεις.

### 2. ✅ Dependency injection: «δώσε μου ό,τι χρειάζομαι»
```php
final class TaskService
{
    public function __construct(
        private TaskStorage $storage,      // interface
        private Channel $notifier,         // interface
        private ClockInterface $clock,     // PSR-20
    ) {}
}
```
Αυτό είναι όλο: **constructor injection**, με interfaces. Η κλάση δεν ξέρει από πού έρχονται.

### 3. Composition root: ένα σημείο που «συναρμολογεί»
```php
// bin/app.php
$service = new TaskService(
    storage: new JsonStorage(__DIR__ . '/../var/tasks.json'),
    notifier: new ConsoleChannel(),
    clock: new SystemClock(),
);
```
Στα tests: `new TaskService(new InMemoryStorage(), new FakeChannel(), new FrozenClock('2026-01-01'))`.

### 4. Container: ο «συναρμολογητής» γίνεται αυτόματος
Όταν έχεις 50 κλάσεις, το χειροκίνητο `new` κουράζει. Το **container** (PSR-11) ξέρει πώς να φτιάξει την καθεμία:
```php
interface ContainerInterface
{
    public function get(string $id): mixed;
    public function has(string $id): bool;
}
```
Το **autowiring** διαβάζει τους τύπους του constructor (με Reflection) και φτιάχνει μόνο του τις εξαρτήσεις. Έτσι δουλεύει το Symfony (εβδ. 6).

### 5. ❌ Anti-patterns
- **Service locator**: `$this->container->get(Mailer::class)` μέσα στην κλάση. Κρύβει τις εξαρτήσεις.
- **Static / global**: `Mailer::send()`, `global $db`. Δεν αντικαθίστανται στα tests.
- **Πάρα πολλές εξαρτήσεις** (πάνω από 5–6 στον constructor): η κλάση κάνει πολλά, χώρισέ τη (SOLID, εβδ. 4).

✅ Ένας απλός κανόνας: το `new` επιτρέπεται για **values** (`Task`, `Money`, exceptions), όχι για **services** (storage, mailer, http client).

## Άσκηση (40')
Στο `projects/task-tracker`:

1. `composer require psr/clock`. Φτιάξε `SystemClock implements ClockInterface` και `FrozenClock implements ClockInterface` (σταθερή ώρα).
2. `final class TaskService` με constructor injection (`TaskStorage`, `Channel`, `ClockInterface`) και μεθόδους `add(string $title, Priority $p): Task`, `complete(int $id): void`, `pending(): array`.
3. Composition root στο `bin/app.php`, με named arguments.
4. Δεύτερο «σενάριο» στο `bin/demo.php` με `InMemoryStorage` + `FrozenClock`: ίδιο service, άλλα κομμάτια.
5. Γράψε έναν **μίνι container** (`src/Container.php`) με `set(string $id, Closure $factory)` και `get(string $id)` που κρατάει singletons.
6. Ξαναγράψε το `bin/app.php` να χρησιμοποιεί τον container.
7. Γράψε σε σχόλιο γιατί το `$container->get()` **μέσα** στο `TaskService` θα ήταν λάθος.
8. **Bonus:** autowiring με `ReflectionClass::getConstructor()->getParameters()`: αν δεν υπάρχει factory, φτιάξε την κλάση διαβάζοντας τους τύπους των παραμέτρων.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 5"`, `git push`.
