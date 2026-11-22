# Εβδ. 6 – Μέρα 5: Tests και console commands στο Symfony ✅

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Τρία είδη tests
| Είδος | Βάση | Τι ελέγχει |
|---|---|---|
| **Unit** (`TestCase`) | PHPUnit σκέτο | Services, value objects, λογική, χωρίς Symfony |
| **Integration** (`KernelTestCase`) | Με container | Services με πραγματικές εξαρτήσεις, repositories με βάση |
| **Functional** (`WebTestCase`) | Ψεύτικος browser | Ολόκληρες σελίδες: route → controller → Twig |

### 2. Βάση για τα tests
`.env.test.local`:
```dotenv
DATABASE_URL="mysql://root:root@db:3306/symfony?serverVersion=11.8.9-MariaDB&charset=utf8mb4"
```
Το Doctrine προσθέτει αυτόματα `_test` στο όνομα, οπότε η βάση γίνεται `symfony_test`.
```bash
php bin/console --env=test doctrine:database:create
php bin/console --env=test doctrine:migrations:migrate -n
php bin/console --env=test doctrine:fixtures:load -n
```
💡 Το πακέτο `dama/doctrine-test-bundle` τυλίγει κάθε test σε transaction με rollback, ώστε η βάση να μένει καθαρή.

### 3. Functional test
```php
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class MovieControllerTest extends WebTestCase
{
    public function testTheListShowsMovies(): void
    {
        $client = static::createClient();
        $client->request('GET', '/movies');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Ταινίες');
        self::assertSelectorCount(10, 'article');
    }

    public function testGuestsCannotAddMovies(): void
    {
        $client = static::createClient();
        $client->request('GET', '/movies/new');

        self::assertResponseRedirects('/login');
    }

    public function testAUserCanAddAMovie(): void
    {
        $client = static::createClient();
        $user = static::getContainer()->get(UserRepository::class)->findOneBy(['email' => 'test@example.com']);
        $client->loginUser($user);

        $client->request('GET', '/movies/new');
        $client->submitForm('Αποθήκευση', [
            'movie[title]' => 'Creed III',
            'movie[year]' => 2023,
        ]);

        self::assertResponseRedirects();
        $client->followRedirect();
        self::assertSelectorTextContains('h1', 'Creed III');
    }
}
```

### 4. Console commands
```bash
php bin/console make:command app:movies:import
```
```php
#[AsCommand(name: 'app:movies:import', description: 'Εισάγει ταινίες από CSV')]
final class ImportMoviesCommand extends Command
{
    public function __construct(private MovieImporter $importer)   // DI, όπως παντού
    {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $count = $this->importer->fromCsv($input->getArgument('file'));
        $io->success("Εισήχθησαν $count ταινίες");

        return Command::SUCCESS;
    }
}
```
Το είδες ήδη στο task-tracker (εβδ. 3). Εδώ απλώς ζει μέσα στο Symfony.

### 5. Εργαλεία ποιότητας, όπως στην εβδ. 4
Τα PHPStan (με `phpstan/phpstan-symfony` και `phpstan/phpstan-doctrine`), Rector (`->withSymfonySets()`) και PHP CS Fixer (`@Symfony`) δουλεύουν όλα κανονικά.

### 6. Πού να πας μετά
- **Messenger**: εργασίες στο παρασκήνιο (emails, εισαγωγές) με queues
- **API Platform**: REST / GraphQL APIs από entities
- **Symfony UX**: Turbo, Stimulus, Live Components (δυναμικό UI χωρίς να γράψεις JS)
- [SymfonyCasts](https://symfonycasts.com): τα καλύτερα tutorials

## Άσκηση (40')
1. Βάση test, migrations, fixtures (με έναν χρήστη `test@example.com`).
2. Unit test για ένα service σου (π.χ. `MovieRanking`), χωρίς Symfony.
3. Functional: η λίστα φορτώνει, το `show` δείχνει τον σωστό τίτλο, και άγνωστο id δίνει 404.
4. Functional: ο επισκέπτης στο `/movies/new` → redirect στο login.
5. Functional: ο συνδεδεμένος χρήστης προσθέτει ταινία με `submitForm`, και κενός τίτλος → η φόρμα ξαναεμφανίζεται με μήνυμα λάθους (422).
6. `app:movies:import` που διαβάζει CSV (με τον generator της εβδ. 5!) και αποθηκεύει μέσω ενός service. Test με `CommandTester`.
7. PHPStan με τα extensions του Symfony και του Doctrine, level 6+.
8. **Bonus:** `composer require symfony/messenger`, και στείλε το «καλωσόρισμα νέου χρήστη» ως message.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 5"`, `git push`.
