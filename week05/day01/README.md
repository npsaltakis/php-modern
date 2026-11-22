# Εβδ. 5 – Μέρα 1: PDO σωστά και το Repository pattern 🗄️

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Η βάση στο ddev
Το ddev έχει ήδη MariaDB: host `db`, χρήστης / κωδικός / βάση όλα `db`.
```bash
ddev mysql          # κονσόλα SQL
ddev describe       # στοιχεία σύνδεσης
```
(Θες γραφικό; `ddev phpmyadmin` ή ένας client όπως το HeidiSQL με τα στοιχεία του `ddev describe`.)

### 2. Σύνδεση με τις σωστές ρυθμίσεις
```php
$pdo = new PDO('mysql:host=db;dbname=db;charset=utf8mb4', 'db', 'db', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,            // λάθη = exceptions
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,                    // πραγματικά prepared statements
]);
```
🆕 8.4: driver-specific κλάσεις, π.χ. `Pdo\Mysql`, `Pdo\Sqlite` (με `PDO::connect()`).

### 3. ✅ Πάντα prepared statements
```php
// ❌ SQL injection: $id = "1 OR 1=1"
$pdo->query("SELECT * FROM movies WHERE id = $id");

// ✅
$stmt = $pdo->prepare('SELECT * FROM movies WHERE id = :id');
$stmt->execute(['id' => $id]);
$movie = $stmt->fetch();   // array ή false
```
⚠️ Ονόματα **πινάκων και στηλών** δεν γίνονται παράμετροι. Αν έρχονται από τον χρήστη (π.χ. ταξινόμηση), έλεγξέ τα με λίστα επιτρεπτών τιμών (`match` ή enum).

### 4. Transactions
```php
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE accounts SET balance = balance - ? WHERE id = ?')->execute([$amount, $from]);
    $pdo->prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?')->execute([$amount, $to]);
    $pdo->commit();
} catch (\Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

### 5. Repository pattern
Η λογική δεν ξέρει από SQL. Ζητάει objects από ένα «αποθετήριο»:
```php
interface MovieRepository
{
    public function get(int $id): Movie;           // πετάει MovieNotFound
    /** @return list<Movie> */
    public function findByGenre(Genre $genre): array;
    public function save(Movie $movie): void;
}

final class PdoMovieRepository implements MovieRepository
{
    public function __construct(private PDO $pdo) {}

    public function get(int $id): Movie
    {
        $stmt = $this->pdo->prepare('SELECT * FROM movies WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch() ?: throw MovieNotFound::withId($id);

        return $this->hydrate($row);
    }

    /** @param array<string, mixed> $row */
    private function hydrate(array $row): Movie
    {
        return new Movie(
            id: (int) $row['id'],
            title: $row['title'],
            year: (int) $row['year'],
            genre: Genre::from($row['genre']),
        );
    }
}
```
Είναι το **D** του SOLID στην πράξη. Στα tests χρησιμοποιείς `InMemoryMovieRepository`.

### 6. Migrations
Οι αλλαγές στη βάση γράφονται σε **αρχεία SQL με σειρά** (`001_create_movies.sql`, `002_add_rating.sql`) που μπαίνουν στο git. Ποτέ «το άλλαξα με το χέρι στον server». (Στο Symfony το κάνει το Doctrine Migrations, εβδ. 6.)

## Άσκηση (40')
Στο `projects/movies-web/` (το project της εβδομάδας):

1. `composer init` με autoload `App\` → `src/`.
2. `migrations/001_create_movies.sql`: πίνακας `movies` (id, title, year, genre, rating DECIMAL(3,1), created_at). Τρέξ' το με `ddev mysql < projects/movies-web/migrations/001_create_movies.sql` (από τη ρίζα του repo, εκτός ssh).
3. `src/Database.php`: static factory `Database::connect(): PDO` με τις σωστές ρυθμίσεις.
4. `src/Movie.php` (readonly) και `src/Genre.php` (enum).
5. `MovieRepository` interface και `PdoMovieRepository` με `get`, `all`, `findByGenre`, `save` (INSERT ή UPDATE ανάλογα με το id).
6. `bin/seed.php`: βάζει 6 ταινίες μέσω του repository.
7. Δοκίμασε SQL injection σε μια **σκόπιμα λάθος** μέθοδο με `query("... $id")` και `$id = "0 OR 1=1"`. Μετά σβήσ' τη!
8. **Bonus:** μέθοδος `transferRating()` ή οτιδήποτε με 2 UPDATE σε transaction. Πέτα exception στη μέση και επιβεβαίωσε ότι έγινε rollback.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 1"`, `git push`.
