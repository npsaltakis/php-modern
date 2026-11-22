# Εβδ. 5 – Μέρα 5: Debugging και performance: Xdebug, OPcache ⚡

Τέλος στα `var_dump(); die;`. Και πώς κάνεις την PHP γρήγορη χωρίς να μαντεύεις.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Xdebug με το ddev και το VS Code
```bash
ddev xdebug on        # ενεργοποίηση (κάνει την PHP πιο αργή, κλείσ' το όταν τελειώσεις)
ddev xdebug off
```
Στο VS Code: επέκταση **PHP Debug** (xdebug.php-debug) και `.vscode/launch.json`:
```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Listen for Xdebug (ddev)",
            "type": "php",
            "request": "launch",
            "port": 9003,
            "pathMappings": { "/var/www/html": "${workspaceFolder}" }
        }
    ]
}
```
F5 → breakpoint (κλικ αριστερά από τον αριθμό γραμμής) → άνοιξε τη σελίδα. Ο κώδικας σταματά και βλέπεις **όλες** τις μεταβλητές και το call stack, και προχωράς βήμα-βήμα (F10 / F11).

💡 Για CLI scripts, μέσα στο `ddev ssh`: `XDEBUG_TRIGGER=1 php bin/app.php`.

### 2. Γρήγορα εργαλεία χωρίς Xdebug
```php
dump($var);   // symfony/var-dumper (composer require --dev symfony/var-dumper)
dd($var);     // dump and die
error_log(print_r($data, true));   // στο log: ddev logs -f
```

### 3. OPcache
Η PHP μεταφράζει τον κώδικα σε opcodes **σε κάθε αίτημα**. Το OPcache τα κρατάει στη μνήμη, και είναι η μεγαλύτερη δωρεάν βελτίωση ταχύτητας. Στην παραγωγή:
```ini
opcache.enable=1
opcache.validate_timestamps=0   ; δεν ελέγχει αλλαγές αρχείων (reset στο deploy)
opcache.memory_consumption=256
```
Στο deploy: `composer install --no-dev --optimize-autoloader`. Για frameworks υπάρχει και **preloading**.

### 4. JIT (8.0+)
Μεταφράζει «καυτό» κώδικα σε κώδικα μηχανής. Βοηθάει σε **υπολογισμούς**. Σε τυπικές web εφαρμογές, που περιμένουν τη βάση, η διαφορά είναι μικρή.

### 5. Πού χάνεται συνήθως ο χρόνος
1. **N+1 queries:** ένα query για τη λίστα, και ένα για **κάθε** γραμμή
   ```php
   foreach ($movies as $m) {
       $director = $directors->get($m->directorId);   // ❌ 1 + N queries
   }
   // ✅ ένα query με JOIN, ή WHERE id IN (...)
   ```
2. Queries χωρίς **index** (`EXPLAIN SELECT ...`)
3. Εξωτερικά APIs χωρίς cache ή timeout
4. Τεράστια δεδομένα στη μνήμη. Λύση: generators (`yield`) και pagination

### 6. Μέτρα, μη μαντεύεις
```php
$start = hrtime(true);
// ...
printf("%.2f ms\n", (hrtime(true) - $start) / 1e6);
printf("%.1f MB\n", memory_get_peak_usage(true) / 1024 / 1024);
```
Για σοβαρό profiling: **XHGui** (`ddev xhgui on`) ή **Blackfire**.

### 7. Generators για μεγάλα δεδομένα
```php
/** @return \Generator<int, list<string|null>> */
function readCsv(string $path): \Generator
{
    $file = fopen($path, 'r');
    while (($row = fgetcsv($file, escape: '')) !== false) {
        yield $row;   // μία γραμμή κάθε φορά στη μνήμη
    }
    fclose($file);
}
```

## Άσκηση (40')
1. Ρύθμισε το Xdebug με το VS Code. Βάλε breakpoint στο `MovieController::show()` και άνοιξε `https://movies.php-modern.ddev.site/movies/1`.
2. Πέρασε βήμα-βήμα (F11) μέσα στο router μέχρι να βρει τη διαδρομή.
3. Breakpoint σε CLI: `XDEBUG_TRIGGER=1 php bin/seed.php`.
4. Πρόσθεσε πίνακα `directors` και στήλη `movies.director_id`. Γράψε σκόπιμα **N+1** για τη λίστα. Μέτρα queries (με μετρητή στο repository) και χρόνο.
5. Διόρθωσέ το με ένα JOIN και σύγκρινε.
6. `EXPLAIN SELECT * FROM movies WHERE genre = 'drama'` πριν και μετά από `CREATE INDEX`.
7. Generator: διάβασε ένα CSV 100.000 γραμμών (φτιάξ' το με script) με `yield` και με `file()`. Σύγκρινε το `memory_get_peak_usage`.
8. **Bonus:** `ddev xhgui on`, άνοιξε μερικές σελίδες, και δες το profile με `ddev xhgui launch`.

⚠️ Στο τέλος: `ddev xdebug off`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 5"`, `git push`.
