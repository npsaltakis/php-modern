# Εβδ. 6 – Μέρα 3: Doctrine: entities, migrations, repositories 🗃️

Το Doctrine ORM αντιστοιχίζει **κλάσεις ↔ πίνακες**. Γράφεις PHP objects και εκείνο φτιάχνει τα SQL.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Σύνδεση με τη βάση του ddev
Στο `projects/movies-symfony/.env.local` (όχι στο git!):
```dotenv
DATABASE_URL="mysql://root:root@db:3306/symfony?serverVersion=11.8.9-MariaDB&charset=utf8mb4"
```
```bash
php bin/console doctrine:database:create    # φτιάχνει τη βάση «symfony»
```

### 2. Entity
```bash
php bin/console make:entity Movie   # ερωτήσεις: πεδία, τύποι, nullable
```
Βγάζει κάτι σαν αυτό (το καθαρίζουμε λίγο):
```php
namespace App\Entity;

use App\Repository\MovieRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: MovieRepository::class)]
class Movie
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    public private(set) ?int $id = null;

    #[ORM\Column(length: 255)]
    public string $title;

    #[ORM\Column]
    public int $year;

    #[ORM\Column(enumType: Genre::class)]
    public Genre $genre;

    #[ORM\Column(type: 'decimal', precision: 3, scale: 1)]
    public string $rating = '0.0';

    #[ORM\ManyToOne(inversedBy: 'movies')]
    public ?Director $director = null;
}
```
- Τα **enums** αποθηκεύονται κανονικά (`enumType`)
- Οι σχέσεις γράφονται με `ManyToOne`, `OneToMany`, `ManyToMany`
- ⚠️ Τα entities **δεν** είναι `final` ούτε `readonly`, γιατί το Doctrine φτιάχνει proxies και γράφει τα πεδία

### 3. Migrations
```bash
php bin/console make:migration              # συγκρίνει entities ↔ βάση, γράφει το SQL
php bin/console doctrine:migrations:migrate # το εκτελεί
```
Τα αρχεία στο `migrations/` **μπαίνουν στο git**. Είναι η ιστορία της βάσης σου (θυμάσαι το `001_create_movies.sql`;).

### 4. Αποθήκευση: EntityManager
```php
use Doctrine\ORM\EntityManagerInterface;

public function create(EntityManagerInterface $em): Response
{
    $movie = new Movie();
    $movie->title = 'Rocky';
    $movie->year = 1976;
    $movie->genre = Genre::Drama;

    $em->persist($movie);   // «παρακολούθησέ το»
    $em->flush();           // τώρα γράψε (όλα μαζί, σε transaction)

    return $this->redirectToRoute('movie_show', ['id' => $movie->id]);
}
```
Για αλλαγή σε υπάρχον: το φέρνεις, αλλάζεις πεδία, και κάνεις `flush()`. Δεν χρειάζεται `persist`.

### 5. Repository
```php
// src/Repository/MovieRepository.php (το φτιάχνει το make:entity)
/** @return list<Movie> */
public function topRated(int $limit = 10): array
{
    return $this->createQueryBuilder('m')
        ->andWhere('m.rating >= :min')
        ->setParameter('min', 7)            // πάντα parameters (ασφάλεια!)
        ->orderBy('m.rating', 'DESC')
        ->setMaxResults($limit)
        ->getQuery()
        ->getResult();
}
```
Έτοιμα: `find($id)`, `findAll()`, `findBy(['genre' => Genre::Drama], ['year' => 'DESC'])`, `findOneBy([...])`.

### 6. Entity απευθείας στον controller
```php
#[Route('/movies/{id}')]
public function show(Movie $movie): Response   // το Symfony κάνει find(), ή 404 μόνο του
{
    return $this->render('movie/show.html.twig', ['movie' => $movie]);
}
```

### 7. ⚠️ N+1 με το Doctrine
Οι σχέσεις φορτώνονται **lazy**: το `movie.director.name` σε loop κάνει ένα query ανά ταινία. Λύση: `->leftJoin('m.director', 'd')->addSelect('d')`. Ο profiler σού δείχνει πόσα queries έγιναν!

### 8. Fixtures: δοκιμαστικά δεδομένα
```bash
composer require --dev orm-fixtures
php bin/console make:fixtures MovieFixtures
php bin/console doctrine:fixtures:load
```

## Άσκηση (40')
1. `.env.local` με το `DATABASE_URL` και `doctrine:database:create`.
2. `enum Genre: string` στο `src/Enum/`.
3. Entities `Movie` και `Director` με σχέση ManyToOne / OneToMany (με `make:entity`).
4. `make:migration` και `migrate`. Δες τους πίνακες με `ddev mysql -D symfony -e "SHOW TABLES"`.
5. Fixtures με 3 σκηνοθέτες και 10 ταινίες.
6. Άλλαξε το `MovieCatalog` της χτεσινής μέρας να χρησιμοποιεί το `MovieRepository`.
7. `show(Movie $movie)` με αυτόματη φόρτωση. Δοκίμασε άγνωστο id (404).
8. Εμφάνισε σκηνοθέτη στη λίστα και δες στον profiler τα queries (N+1!). Διόρθωσέ το με join στο repository.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 3"`, `git push`.
