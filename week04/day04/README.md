# Εβδ. 4 – Μέρα 4: Testing με PHPUnit 🧪

Το δίχτυ ασφαλείας που σου επιτρέπει να κάνεις refactor χωρίς φόβο.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Εγκατάσταση
Μέσα στο `ddev ssh`, στο `projects/task-tracker`:
```bash
composer require --dev phpunit/phpunit
vendor/bin/phpunit --generate-configuration    # φτιάχνει phpunit.xml
```
Στο `composer.json`: `"autoload-dev": { "psr-4": { "Tests\\": "tests/" } }` και `"scripts": { "test": "phpunit" }`.

### 2. Το πρώτο test
```php
<?php

declare(strict_types=1);

namespace Tests\Domain;

use App\Domain\Task;
use App\Domain\Exception\InvalidTaskTitle;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class TaskTest extends TestCase
{
    #[Test]
    public function a_new_task_is_not_done(): void
    {
        $task = new Task('Διάβασμα');

        self::assertFalse($task->done);
    }

    #[Test]
    public function it_rejects_an_empty_title(): void
    {
        $this->expectException(InvalidTaskTitle::class);

        new Task('   ');
    }
}
```
```bash
composer test
```

### 3. Η δομή AAA
```php
// Arrange: ετοιμάζεις
$cart = new Cart();
$cart->add('Βιβλίο', Money::eur(10), qty: 2);

// Act: κάνεις ΕΝΑ πράγμα
$total = $cart->total();

// Assert: ελέγχεις
self::assertEquals(Money::eur(20), $total);
```
✅ Ένα test ελέγχει **μία συμπεριφορά**, και το όνομά του την περιγράφει σαν πρόταση.

### 4. Data providers: ίδιο test, πολλές τιμές
```php
#[Test]
#[DataProvider('slugs')]
public function it_makes_slugs(string $input, string $expected): void
{
    self::assertSame($expected, slugify($input));
}

public static function slugs(): iterable
{
    yield 'κενά' => ['Hello World', 'hello-world'];
    yield 'trim' => ['  Rocky ', 'rocky'];
    yield 'σύμβολα' => ['C++ & PHP!', 'c-php'];
}
```

### 5. Test doubles
| Είδος | Τι κάνει |
|---|---|
| **Fake** | Απλή δουλεύουσα υλοποίηση (`InMemoryStorage`, `FrozenClock`) ✅ η αγαπημένη μας |
| **Stub** | Επιστρέφει προκαθορισμένες τιμές |
| **Mock** | Ελέγχει ότι **κλήθηκε** μια μέθοδος |

```php
$channel = $this->createMock(Channel::class);
$channel->expects(self::once())
        ->method('send')
        ->with('nikos', self::stringContains('ολοκληρώθηκε'));

$service = new TaskService(new InMemoryStorage(), $channel, new FrozenClock('2026-01-01'));
$service->complete($id);
```
💡 Προτίμησε fakes. Τα πολλά mocks κάνουν τα tests εύθραυστα, γιατί ελέγχουν το **πώς** αντί για το **τι**.

### 6. Τι ελέγχουμε
- ✅ Λογική: υπολογισμούς, κανόνες, μετατροπές, edge cases (κενό, 0, αρνητικό, όριο)
- ✅ Value objects και domain
- ⚠️ Λιγότερο: getters, framework, κώδικα χωρίς λογική
- Coverage: `XDEBUG_MODE=coverage vendor/bin/phpunit --coverage-text`. Είναι **ένδειξη**, όχι στόχος. 100% coverage δεν σημαίνει 0 bugs.

### (Εναλλακτική: Pest)
Πιο σύντομη σύνταξη πάνω στο PHPUnit: `test('νέο task δεν είναι done', fn() => expect(new Task('x')->done)->toBeFalse());`. Αξίζει να το δεις αργότερα. Εδώ μένουμε στο PHPUnit, που το βρίσκεις παντού.

## Άσκηση (40')
Στο `projects/task-tracker`:

1. Εγκατάσταση PHPUnit, `phpunit.xml`, `composer test`.
2. `tests/Domain/TaskTest.php`: νέο task όχι done, `complete()` το κάνει done, κενός τίτλος → exception, 101 χαρακτήρες → exception.
3. `PriorityTest` με data provider: `tryFrom` για `low` / `normal` / `high` / `xyz`.
4. `tests/Service/TaskServiceTest.php` με `InMemoryStorage` και `FrozenClock`: το `add` αποθηκεύει, το `pending()` φέρνει μόνο τα ανολοκλήρωτα, και το `complete` αγνώστου id → `TaskNotFound`.
5. Ένα test με **mock** του `Channel` που ελέγχει ότι το `complete()` στέλνει ειδοποίηση.
6. Χάλασε σκόπιμα τη λογική (π.χ. το `pending()` να γυρίζει όλα) και δες ποια tests κοκκινίζουν.
7. `tests/Storage/JsonStorageTest.php` με προσωρινό αρχείο (`sys_get_temp_dir()`): save → load δίνει τα ίδια, και χαλασμένο JSON → `StorageCorrupted`.
8. **Bonus:** coverage report. Ποια σημεία δεν καλύπτονται;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 4"`, `git push`.
