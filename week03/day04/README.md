# Εβδ. 3 – Μέρα 4: Interfaces, abstract, traits, `final`: composition over inheritance 🧩

Πότε κληρονομικότητα, πότε interface, πότε trait, και γιατί οι έμπειροι λένε «σχεδόν ποτέ `extends`».

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Τα εργαλεία
| | Τι είναι | Πότε |
|---|---|---|
| `interface` | «Συμβόλαιο»: **τι** κάνει κάτι, όχι πώς | Σχεδόν πάντα, στα όρια (storage, mailer, clock) |
| `abstract class` | Μισοτελειωμένη κλάση με κοινό κώδικα | Σπάνια: πραγματικό «είναι-ένα» με κοινή λογική |
| `trait` | Copy-paste κώδικα από τον compiler | Μικρά, ανεξάρτητα κομμάτια (π.χ. `HasTimestamps`) |
| `final class` | Δεν κληρονομείται | ✅ **Προεπιλογή** για κάθε νέα κλάση |

### 2. Interface
```php
interface TaskStorage
{
    /** @return list<Task> */
    public function load(): array;

    /** @param list<Task> $tasks */
    public function save(array $tasks): void;
}

final class JsonStorage implements TaskStorage { /* ... */ }
final class InMemoryStorage implements TaskStorage { /* ... */ }   // για tests!
```
Ο κώδικας που χρησιμοποιεί storage εξαρτάται από το **interface**, όχι από το JSON. Αύριο αλλάζεις σε βάση χωρίς να αγγίξεις τίποτα άλλο.

### 3. Γιατί όχι κληρονομικότητα
```php
// ❌ Το κλασικό «δέντρο» που σπάει
class Notification {}
class EmailNotification extends Notification {}
class UrgentEmailNotification extends EmailNotification {}
class UrgentSmsNotification extends SmsNotification {}   // διπλός κώδικας «urgent»…
```
Προβλήματα: σφιχτό δέσιμο, μια αλλαγή στον γονιό σπάει τα παιδιά, και συνδυασμοί που «εκρήγνυνται».

### 4. ✅ Composition: «έχει-ένα» αντί για «είναι-ένα»
```php
interface Channel
{
    public function send(string $to, string $message): void;
}

final class EmailChannel implements Channel { /* ... */ }
final class SmsChannel implements Channel { /* ... */ }

final class Notifier
{
    public function __construct(private Channel $channel) {}

    public function notify(string $to, string $msg, bool $urgent = false): void
    {
        $this->channel->send($to, $urgent ? "🚨 $msg" : $msg);
    }
}

new Notifier(new SmsChannel())->notify('69...', 'Γεια', urgent: true);
```

### 5. Traits: με μέτρο
```php
trait HasTimestamps
{
    public private(set) ?\DateTimeImmutable $updatedAt = null;

    public function touch(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }
}

final class Task { use HasTimestamps; }
```
⚠️ Αν ένα trait χρειάζεται dependencies ή γίνεται μεγάλο, θέλει δική του κλάση (composition).

### 6. Γιατί `final` από προεπιλογή
- Σε προστατεύει από κληρονομικότητα που δεν σχεδίασες
- Το βγάζεις εύκολα όταν το χρειαστείς. Το αντίθετο σπάει κώδικα.
- Για «εναλλακτικές» υλοποιήσεις και στα tests, χρησιμοποιείς interfaces

## Άσκηση (40')
Στο `projects/task-tracker`:

1. Interface `App\Storage\TaskStorage` με `load()` / `save()`, και `JsonStorage implements TaskStorage`.
2. `InMemoryStorage implements TaskStorage` (κρατάει τα tasks σε πίνακα). Θα σου χρειαστεί στα tests την εβδ. 4!
3. Interface `App\Notify\Channel` και δύο υλοποιήσεις: `ConsoleChannel` (echo) και `FileChannel` (γράφει σε `.log`).
4. `final class Notifier` με composition, όπως στη θεωρία.
5. Trait `HasTimestamps` στο `Task`, με `touch()` όταν γίνεται `done`.
6. Κάνε όλες τις κλάσεις `final` (εκτός αν υπάρχει λόγος). Αν έβαλες τον κανόνα `final_class` στο CS Fixer, το κάνει μόνο του.
7. Γράψε σε σχόλιο: γιατί το `TaskList` δέχεται `TaskStorage` και όχι `JsonStorage`;
8. **Bonus:** decorator `UppercaseChannel implements Channel`, που τυλίγει ένα άλλο `Channel` και κάνει το μήνυμα κεφαλαία. Χωρίς `extends`!

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 4"`, `git push`.
