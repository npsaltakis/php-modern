# Εβδ. 6 – Μέρα 1: Symfony: εγκατάσταση, δομή, controllers, routing 🎼

Όλα όσα έφτιαξες με το χέρι την εβδ. 5 (front controller, router, DI, Request / Response) τα δίνει έτοιμα το Symfony, γραμμένα από χιλιάδες ανθρώπους και δοκιμασμένα σε production.

**Χρόνος:** Θεωρία 20' · Άσκηση 40' · **URL:** https://symfony.php-modern.ddev.site

## Θεωρία (20')

### 1. Εγκατάσταση (μέσα στο `ddev ssh`)
```bash
cd projects
composer create-project symfony/skeleton movies-symfony
cd movies-symfony
composer require twig orm form validator security asset
composer require --dev maker phpunit/phpunit symfony/browser-kit symfony/css-selector
```
Το **skeleton** είναι ελάχιστο, και προσθέτεις μόνο ό,τι χρειάζεσαι. Τα ονόματα `twig`, `orm`, `maker` είναι **aliases** του Symfony Flex, που κατεβάζει τα πακέτα **και** τα ρυθμίζει μόνο του (recipes).

Το ddev είναι ήδη ρυθμισμένο: το https://symfony.php-modern.ddev.site δείχνει στο `projects/movies-symfony/public/`.

### 2. Η δομή
```
movies-symfony/
├── bin/console          ← τα εργαλεία (σαν το bin/app.php σου)
├── config/              ← ρυθμίσεις (YAML) και routes
├── public/index.php     ← ο front controller (σαν τον δικό σου!)
├── src/
│   ├── Controller/
│   ├── Entity/          ← (Τετάρτη)
│   └── Repository/
├── templates/           ← Twig (αύριο)
├── var/                 ← cache, logs (όχι στο git)
├── .env                 ← προεπιλογές (στο git)
└── .env.local           ← τα δικά σου μυστικά (ΟΧΙ στο git)
```

### 3. Controller και route με attributes
```php
<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class MovieController extends AbstractController
{
    #[Route('/movies', name: 'movie_index', methods: ['GET'])]
    public function index(): Response
    {
        return new Response('<h1>Ταινίες</h1>');
    }

    #[Route('/movies/{id}', name: 'movie_show', requirements: ['id' => '\d+'])]
    public function show(int $id): Response
    {
        return $this->json(['id' => $id]);
    }
}
```
Θυμάσαι τα attributes από την εβδ. 1; Εδώ τα διαβάζει το Symfony για να φτιάξει τον router.

### 4. Χρήσιμα εργαλεία του `bin/console`
```bash
php bin/console list                     # όλες οι εντολές
php bin/console debug:router             # όλα τα routes
php bin/console make:controller Movie    # σκελετός controller + template
php bin/console cache:clear
```

### 5. Request και Response
Ό,τι χρειάζεσαι το ζητάς ως **παράμετρο** της μεθόδου, και το Symfony σού το δίνει:
```php
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;

#[Route('/movies')]
public function index(Request $request, #[MapQueryParameter] string $sort = 'rating'): Response
{
    $genre = $request->query->get('genre');   // σαν $_GET['genre'], αλλά ασφαλέστερα
    // ...
    return $this->redirectToRoute('movie_show', ['id' => 5]);
}
```

### 6. Profiler: ο καλύτερος φίλος σου
`composer require --dev profiler`. Μετά κάτω στη σελίδα εμφανίζεται η **web debug toolbar**: χρόνος, queries, routes, logs, όλα με ένα κλικ. 🔥

## Άσκηση (40')
1. Εγκατάσταση όπως στη θεωρία, μέσα στο `ddev ssh`.
2. Άνοιξε https://symfony.php-modern.ddev.site και δες τη σελίδα καλωσορίσματος.
3. `composer require --dev profiler`.
4. `MovieController` με `index()` (λίστα σε **array** προς το παρόν, όχι βάση) και `show(int $id)`. Για άγνωστο id: `throw $this->createNotFoundException()`.
5. `php bin/console debug:router`: βρες τα δικά σου routes.
6. `#[MapQueryParameter]` για το `?sort=`, με enum `SortBy` και default.
7. Σύγκρινε με τον δικό σου router της εβδ. 5: τι κάνει ίδιο; Τι κάνει **παραπάνω**;
8. **Bonus:** route `/api/movies` που επιστρέφει JSON με `$this->json($movies)`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 1"`, `git push`.
