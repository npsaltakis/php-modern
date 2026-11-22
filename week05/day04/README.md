# Εβδ. 5 – Μέρα 4: Design patterns στην PHP 🧠

Έτοιμες λύσεις σε προβλήματα που ξανασυναντάς. Τα 6 που θα δεις **παντού** (και στο Symfony).

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Strategy: εναλλάξιμοι αλγόριθμοι
Το είδες ήδη στο SOLID / O (τρόποι πληρωμής, εκπτώσεις).
```php
interface ShippingStrategy { public function cost(Order $order): Money; }

final class Checkout
{
    public function __construct(private ShippingStrategy $shipping) {}
}
```
**Πότε:** πολλές παραλλαγές της ίδιας δουλειάς, που επιλέγονται τη στιγμή της εκτέλεσης.

### 2. Factory: «ποια κλάση να φτιάξω;»
```php
final class ShippingFactory
{
    public function for(Country $country): ShippingStrategy
    {
        return match ($country) {
            Country::GR => new Elta(),
            Country::CY => new AcsCyprus(),
            default => new Dhl(),
        };
    }
}
```
Και τα **named constructors** (`Money::eur(10)`, `TaskNotFound::withId(5)`) είναι μια απλή μορφή factory.

### 3. Decorator: προσθήκη συμπεριφοράς χωρίς `extends`
```php
final class CachedMovieRepository implements MovieRepository
{
    /** @var array<int, Movie> */
    private array $cache = [];

    public function __construct(private MovieRepository $inner) {}

    public function get(int $id): Movie
    {
        return $this->cache[$id] ??= $this->inner->get($id);
    }
}

$repo = new CachedMovieRepository(new PdoMovieRepository($pdo));
```
**Πότε:** cache, logging, retry, μετρήσεις, γύρω από κάτι που υπάρχει. Ίδιο interface, «τυλιγμένο».

### 4. Adapter: φέρνει ξένο API στο δικό σου interface
```php
interface Mailer { public function send(Email $to, string $subject, string $body): void; }

final class SymfonyMailerAdapter implements Mailer
{
    public function __construct(private \Symfony\Component\Mailer\MailerInterface $mailer) {}

    public function send(Email $to, string $subject, string $body): void
    {
        $this->mailer->send(new \Symfony\Component\Mime\Email()->to($to->value)->subject($subject)->text($body));
    }
}
```
**Πότε:** κάθε φορά που χρησιμοποιείς εξωτερική βιβλιοθήκη ή API. Η λογική σου δεν ξέρει ποια είναι, και αλλάζει εύκολα.

### 5. Observer / Events: «όταν γίνει Χ, ειδοποίησε όσους ενδιαφέρονται»
```php
final readonly class OrderPlaced { public function __construct(public int $orderId) {} }

$dispatcher->listen(OrderPlaced::class, fn(OrderPlaced $e) => $mailer->sendConfirmation($e->orderId));
$dispatcher->listen(OrderPlaced::class, fn(OrderPlaced $e) => $stock->reserve($e->orderId));

$dispatcher->dispatch(new OrderPlaced(42));
```
**Πότε:** δευτερεύουσες ενέργειες που δεν πρέπει να «φουσκώνουν» την κύρια λογική (S του SOLID). Στο Symfony είναι το EventDispatcher. Υπάρχει και PSR-14.

### 6. Value Object, Repository, DTO
Τα ξέρεις ήδη: εβδ. 1–2 (Value Object, DTO) και Δευτέρα (Repository). Είναι τα πιο χρήσιμα από όλα.

### ❌ Singleton (το «anti-pattern»)
```php
Database::getInstance()->query(...);   // global state με άλλο όνομα
```
Κρύβει εξαρτήσεις και δυσκολεύει τα tests. Αντί γι' αυτό: **ένα** instance στον container, και DI.

✅ **Κανόνας:** τα patterns είναι λεξιλόγιο, όχι στόχος. Βάλε ένα όταν **λύνει** πρόβλημα που έχεις.

## Άσκηση (40')
Στο `projects/movies-web/`:

1. **Decorator:** `CachedMovieRepository` γύρω από το `PdoMovieRepository`. Βάλε ένα `error_log('SQL!')` στο PDO και επιβεβαίωσε ότι η 2η κλήση δεν χτυπάει τη βάση.
2. **Decorator:** `LoggingMovieRepository`, που γράφει κάθε κλήση σε log. Τύλιξε τα δύο μαζί: `new Logging(new Cached(new Pdo($pdo)))`.
3. **Strategy:** ταξινόμηση της λίστας με `MovieSorter` interface και υλοποιήσεις `ByRating`, `ByYear`, `ByTitle`.
4. **Factory:** `SorterFactory::fromQuery(?string $sort): MovieSorter` (από το `?sort=rating`), με ασφαλές default.
5. **Observer:** μίνι `EventDispatcher` με `listen()` / `dispatch()`. Event `MovieCreated`, και δύο listeners (log, «καθάρισε την cache»).
6. **Adapter:** interface `PosterProvider` με `posterUrl(Movie $m): ?string`, και `FakePosterProvider`. (Προαιρετικά `TmdbPosterProvider`, αν έχεις κλειδί από το React Native.)
7. Γράψε δίπλα σε κάθε pattern ποιο **πρόβλημα** έλυσε στο project σου.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 4"`, `git push`.
