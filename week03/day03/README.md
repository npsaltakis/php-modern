# Εβδ. 3 – Μέρα 3: Exceptions σωστά 🚨

Πώς χειρίζεσαι τα λάθη ώστε να **φαίνονται** και να μη χάνονται.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Η ιεραρχία
```
Throwable
├── Error                 ← λάθη του κώδικα (TypeError, ValueError, DivisionByZeroError…)
└── Exception             ← αναμενόμενα προβλήματα
    ├── LogicException        ← bug: δεν έπρεπε να συμβεί (InvalidArgumentException, DomainException)
    └── RuntimeException      ← πρόβλημα του περιβάλλοντος (αρχείο, δίκτυο, βάση)
```

### 2. Δικές σου exceptions
```php
namespace App\Domain\Exception;

final class TaskNotFound extends \RuntimeException
{
    public static function withId(int $id): self
    {
        return new self("Δεν βρέθηκε task με id $id");
    }
}

throw TaskNotFound::withId(42);
```
✅ Τα ονόματα λένε **τι** έγινε (`TaskNotFound`), όχι «TaskException». Τα «named constructors» (`withId`) κρατούν τα μηνύματα σε ένα σημείο.

### 3. Exception chaining: κράτα την αιτία
```php
try {
    $json = file_get_contents($path) ?: throw new RuntimeException("Δεν διαβάζεται: $path");
    return json_decode($json, true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    throw new StorageCorrupted("Χαλασμένο αρχείο: $path", previous: $e);   // 👈 previous
}
```

### 4. Τα 6 λάθη που βλέπουμε συχνά
```php
// ❌ 1. Κατάποση: το λάθος εξαφανίζεται
try { save(); } catch (Exception $e) {}

// ❌ 2. Pokemon catch (τα πιάνεις όλα)
catch (\Throwable $e) { echo 'Κάτι πήγε στραβά'; }

// ❌ 3. Exceptions για κανονική ροή
try { $user = find($id); } catch (NotFound) { $user = null; }
// ✅ αν το «δεν βρέθηκε» είναι αναμενόμενο: find(): ?User

// ❌ 4. return false / -1 / null για λάθη (ο καλών το ξεχνάει)
// ❌ 5. Μήνυμα χωρίς context: "Error"
// ❌ 6. Εμφάνιση του $e->getMessage() στον χρήστη (διαρρέουν πληροφορίες)
```

### 5. Πού τα πιάνουμε
- **Χαμηλά**: μόνο αν μπορείς να κάνεις κάτι (retry, εναλλακτική τιμή, μετατροπή σε δική σου exception)
- **Ψηλά**: ένας κεντρικός handler (στο `bin/app.php` ή στο front controller) που κάνει log και δείχνει φιλικό μήνυμα

```php
set_exception_handler(function (\Throwable $e): void {
    error_log((string) $e);
    fwrite(STDERR, "Σφάλμα: κάτι πήγε στραβά.\n");
    exit(1);
});
```

### 6. `finally`
Τρέχει πάντα, με ή χωρίς exception. Ιδανικό για «καθάρισμα» (κλείσιμο αρχείων, locks).

## Άσκηση (40')
Στο `projects/task-tracker`:

1. `src/Domain/Exception/`: `TaskNotFound` (με `withId`), `InvalidTaskTitle` (με `empty()` και `tooLong(int $max)`).
2. Το `Task` να πετάει `InvalidTaskTitle` αν ο τίτλος είναι κενός ή πάνω από 100 χαρακτήρες (`mb_strlen`!).
3. `src/Storage/StorageCorrupted.php`. Στο `JsonStorage::load()`, πιάσε το `JsonException` και ξαναπέτα το ως `StorageCorrupted` με `previous`.
4. Δοκίμασε: γράψε χαλασμένο JSON στο αρχείο και τύπωσε `$e->getPrevious()->getMessage()`.
5. Κλάση `TaskList` με `get(int $id): Task` (πετάει `TaskNotFound`) και `find(int $id): ?Task` (επιστρέφει null). Πότε θα χρησιμοποιούσες το καθένα;
6. `set_exception_handler` στο `bin/app.php`.
7. Βρες σε δικό σου παλιό κώδικα ένα από τα 6 λάθη και σημείωσε πώς θα το διόρθωνες.
8. **Bonus:** function `retry(callable $fn, int $times = 3): mixed`, που ξαναδοκιμάζει σε `RuntimeException` και ξαναπετάει την τελευταία.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 3"`, `git push`.
