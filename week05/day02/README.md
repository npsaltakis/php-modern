# Εβδ. 5 – Μέρα 2: Ασφάλεια: XSS, CSRF, SQL injection, passwords, sessions 🔐

Τα 6 πράγματα που **πρέπει** να κάνεις σωστά σε κάθε PHP εφαρμογή.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. XSS: escaping στην **έξοδο**
```php
// ❌ Αν το title είναι <script>…</script>, τρέχει στον browser του επισκέπτη
echo "<h1>{$movie->title}</h1>";

// ✅
function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
echo '<h1>' . e($movie->title) . '</h1>';
```
✅ Κανόνας: **escape κατά την εμφάνιση**, όχι κατά την αποθήκευση. Στη βάση κρατάς το πρωτότυπο κείμενο. (Το Twig του Symfony το κάνει αυτόματα.)
Για URLs: `urlencode()`. Μέσα σε JS: `json_encode($x, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT)`.

### 2. SQL injection
Πάντα prepared statements (χθες). Κανένα string concatenation με δεδομένα του χρήστη.

### 3. Passwords
```php
$hash = password_hash($password, PASSWORD_DEFAULT);   // bcrypt / argon2, με salt αυτόματα

if (password_verify($input, $user->passwordHash)) {
    if (password_needs_rehash($user->passwordHash, PASSWORD_DEFAULT)) {
        // ξαναποθήκευσε με νέο hash
    }
}
```
❌ Ποτέ `md5`, `sha1`, ή «δικός μου αλγόριθμος».

### 4. CSRF
Μια ξένη σελίδα κάνει τον browser σου να στείλει φόρμα στο site σου (με τα cookies σου!).
```php
// Δημιουργία, μία φορά ανά session
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));

// Στη φόρμα
echo '<input type="hidden" name="_token" value="' . e($_SESSION['csrf']) . '">';

// Στο POST
if (!hash_equals($_SESSION['csrf'], $_POST['_token'] ?? '')) {
    http_response_code(419);
    exit('Άκυρο token');
}
```
Το `hash_equals` συγκρίνει σε σταθερό χρόνο (προστασία από timing attacks).

### 5. Sessions και cookies
```php
session_start([
    'cookie_httponly' => true,     // η JS δεν τα διαβάζει
    'cookie_secure' => true,       // μόνο μέσω HTTPS
    'cookie_samesite' => 'Lax',    // βασική προστασία CSRF
    'use_strict_mode' => true,
]);

// Μετά από login: νέο session id (προστασία από session fixation)
session_regenerate_id(true);
```

### 6. Είσοδος: validate νωρίς, τύποι παντού
```php
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: throw new BadRequest();
$email = filter_var($input, FILTER_VALIDATE_EMAIL) ?: throw new BadRequest();
```
Και ακόμα:
- **Uploads:** έλεγξε τον MIME type με `finfo`, όχι την κατάληξη, και αποθήκευσέ τα **εκτός** docroot με τυχαίο όνομα
- **Μυστικά** σε `.env`, όχι στο git
- **Λάθη:** `display_errors=Off` στην παραγωγή. Ο χρήστης βλέπει φιλικό μήνυμα, το log βλέπει τις λεπτομέρειες
- `composer audit` τακτικά

📚 Για παραπάνω: το **OWASP Top 10**.

## Άσκηση (40')
Στο `projects/movies-web/`:

1. Helper `e()` στο `src/functions.php` (autoload `files` στο `composer.json`).
2. Σελίδα `public/xss.php` που δείχνει `$_GET['q']` **χωρίς** escaping. Δοκίμασε `?q=<script>alert(1)</script>`. Μετά πρόσθεσε `e()`.
3. Πίνακας `users` (id, email UNIQUE, password_hash). `bin/create-user.php` που κάνει hash.
4. `src/Auth.php`: `attempt(string $email, string $password): bool` με `password_verify` και `session_regenerate_id`.
5. `src/Csrf.php`: `token(): string` και `validate(?string $token): void` (με `hash_equals`).
6. `public/login.php`: φόρμα με CSRF token. Δοκίμασε να στείλεις τη φόρμα χωρίς token, π.χ. αφαιρώντας το πεδίο από τα DevTools.
7. Ρύθμισε το `session_start()` με όλα τα flags.
8. **Bonus:** μέτρα χρόνο: `hrtime(true)` γύρω από `password_hash` με `PASSWORD_BCRYPT` και `['cost' => 10]` vs `12`. Γιατί το «αργό» είναι καλό εδώ;

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 2"`, `git push`.
