# Εβδ. 5 – Μέρα 3: HTTP: front controller, router, PSR-7 / PSR-15 🌐

Πώς δουλεύει **μέσα** κάθε framework: ένα `index.php` που δέχεται όλα τα αιτήματα.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Παλιά: ένα αρχείο ανά σελίδα
`movies.php`, `movie.php?id=5`, `login.php`… Κάθε αρχείο ξανακάνει σύνδεση, session και έλεγχο. Τα URLs είναι άσχημα, και ό,τι αρχείο βρίσκεται στο docroot εκτελείται.

### 2. ✅ Front controller
**Όλα** τα αιτήματα πάνε στο `public/index.php`:
```
projects/movies-web/
├── public/          ← ΜΟΝΟ αυτό είναι δημόσιο (docroot)
│   └── index.php
├── src/
├── templates/
└── vendor/
```
```php
// public/index.php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

$container = require __DIR__ . '/../config/container.php';
$router = require __DIR__ . '/../config/routes.php';

$response = $router->dispatch($_SERVER['REQUEST_METHOD'], parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$response->send();
```

### 3. Router
```php
$router->get('/', [HomeController::class, 'index']);
$router->get('/movies/{id}', [MovieController::class, 'show']);
$router->post('/movies', [MovieController::class, 'store']);
```
Ταιριάζει μέθοδο + path με regex, βγάζει τις παραμέτρους (`{id}`) και καλεί τον controller. Αν δεν βρει, `404`. Αν το path υπάρχει με άλλη μέθοδο, `405`.

### 4. Request / Response ως objects
Αντί για `$_GET`, `echo` και `header()` σκόρπια:
```php
final readonly class Response
{
    /** @param array<string, string> $headers */
    public function __construct(
        public string $body = '',
        public int $status = 200,
        public array $headers = ['Content-Type' => 'text/html; charset=utf-8'],
    ) {}

    public function send(): void
    {
        http_response_code($this->status);
        foreach ($this->headers as $name => $value) {
            header("$name: $value");
        }
        echo $this->body;
    }
}
```
Ο controller **επιστρέφει** Response και δεν κάνει `echo`. Έτσι γίνεται test.

### 5. Τα πρότυπα: PSR-7, PSR-15, PSR-17
- **PSR-7**: interfaces για `RequestInterface` / `ResponseInterface` (immutable, με μεθόδους `with...()`)
- **PSR-17**: factories για να τα φτιάχνεις
- **PSR-15**: **middleware**, δηλαδή «στρώματα» γύρω από την εφαρμογή:
```php
interface MiddlewareInterface
{
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface;
}
```
Κάθε middleware κάνει κάτι **πριν** ή **μετά** (auth, CSRF, logging, CORS) και καλεί τον επόμενο. Έτοιμες υλοποιήσεις: `nyholm/psr7`, `guzzlehttp/psr7`. Τα Slim και Mezzio είναι χτισμένα πάνω τους. Το Symfony έχει το δικό του `HttpFoundation`, με την ίδια φιλοσοφία.

### 6. Templates: ξεχωριστά από τη λογική
```php
// templates/movie.php: μόνο εμφάνιση
<h1><?= e($movie->title) ?></h1>
<p><?= $movie->year ?></p>
```
```php
function render(string $template, array $data = []): string
{
    extract($data);
    ob_start();
    require __DIR__ . "/../templates/$template.php";
    return (string) ob_get_clean();
}
```

### ddev: έτοιμο URL για το project
Το ddev είναι ήδη ρυθμισμένο (`.ddev/nginx_full/movies.conf`): το **https://movies.php-modern.ddev.site** δείχνει στο `projects/movies-web/public/`, και κάθε URL που δεν είναι αρχείο πάει στο `index.php`. Μόλις φτιάξεις το `public/index.php`, απλώς άνοιξε το URL.

## Άσκηση (40')
Στο `projects/movies-web/`:

1. Δομή φακέλων `public/`, `src/`, `templates/`, `config/`.
2. `src/Http/Response.php` (όπως στη θεωρία), με static helpers `Response::html()`, `::json()`, `::redirect()`, `::notFound()`.
3. `src/Http/Router.php` με `get()`, `post()` και `dispatch()`, με υποστήριξη `{id}` (regex `(?P<id>[^/]+)`).
4. `src/Controller/MovieController.php` με `index()` (λίστα) και `show(int $id)`. Δέχεται `MovieRepository` στον constructor.
5. `templates/layout.php`, `movies/index.php`, `movies/show.php` με `e()` παντού.
6. `public/index.php` ως front controller.
7. Άνοιξε στο https://movies.php-modern.ddev.site τα `/`, `/movies/1`, `/movies/999` (404) και `/xyz` (404).
8. **Bonus:** απλό middleware σύστημα: πίνακας από `Closure(Request, callable $next): Response`. Γράψε ένα `TimingMiddleware` που βάζει header `X-Time` με τον χρόνο εκτέλεσης.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 3"`, `git push`.
