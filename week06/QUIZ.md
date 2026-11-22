# 📝 Κουίζ · Εβδ. 6: Symfony

## Πώς ορίζεις ένα route σε σύγχρονο Symfony;
- [ ] Σε ένα αρχείο `routes.php` με `$router->get(...)`
- [x] Με attribute πάνω από τη μέθοδο του controller: `#[Route('/movies', name: 'movie_list')]`
- [ ] Με σχόλιο `@Route` μόνο
- [ ] Με το όνομα της μεθόδου
> Τα attributes της εβδ. 1 σε πράξη. Όλα τα routes τα βλέπεις με `php bin/console debug:router`.

## Το Twig κάνει αυτόματα escaping σε ό,τι τυπώνεις με `{{ }}`.
- [x] Σωστό
- [ ] Λάθος
> Προστασία από XSS από προεπιλογή. Το `|raw` το κλείνει, και το χρησιμοποιείς μόνο σε HTML που εμπιστεύεσαι.

## Πώς παίρνει ένας controller ένα service, π.χ. `MovieService`;
- [ ] Με `new MovieService()` μέσα στη μέθοδο
- [ ] Με `global $movieService`
- [x] Το ζητάει στον constructor ή στα ορίσματα της μεθόδου, και το autowiring το δίνει
- [ ] Με `require 'MovieService.php'`
> Ο container του Symfony διαβάζει τους τύπους και φτιάχνει ό,τι χρειάζεται. Το dependency injection της εβδ. 3, έτοιμο.

## Πού πρέπει να βρίσκεται η επιχειρησιακή λογική;
- [ ] Στον controller
- [ ] Στο template Twig
- [x] Σε services, ενώ οι controllers μένουν «λεπτοί»
- [ ] Στο `services.yaml`
> Ο controller παίρνει το request, καλεί ένα service και επιστρέφει response. Έτσι τη λογική τη δοκιμάζεις και χωρίς HTTP.

## Τι κάνει ένα Doctrine migration;
- [ ] Μεταφέρει τον κώδικα στον server
- [x] Αλλάζει το σχήμα της βάσης με ελεγχόμενο τρόπο, και η αλλαγή αποθηκεύεται σε αρχείο στο git
- [ ] Αντιγράφει τα δεδομένα σε άλλη βάση
- [ ] Αναβαθμίζει το Symfony
> `make:migration` φτιάχνει το αρχείο από τις αλλαγές στα entities, `doctrine:migrations:migrate` το εφαρμόζει.

## Για να αποθηκευτεί ένα νέο entity, αρκεί το `$em->persist($movie);`.
- [ ] Σωστό
- [x] Λάθος
> Το `persist` λέει στο Doctrine να το παρακολουθεί. Το INSERT γίνεται στο `$em->flush();`.

## Τι είναι το πρόβλημα N+1;
- [ ] Ένα query που επιστρέφει μία γραμμή παραπάνω
- [x] Ένα query για τη λίστα και μετά ένα επιπλέον query για κάθε στοιχείο της (π.χ. `movie.director.name` σε loop)
- [ ] Ένα σφάλμα σύνδεσης
- [ ] Ένα route που δεν βρίσκεται
> Οι σχέσεις φορτώνονται lazy. Λύση: join στο query (`leftJoin('m.director', 'd')->addSelect('d')`). Ο profiler δείχνει πόσα queries έγιναν.

## Πώς ορίζεις ότι ο τίτλος μιας ταινίας είναι υποχρεωτικός;
- [ ] Με `if (empty($title))` σε κάθε controller
- [x] Με attribute validation στο property: `#[Assert\NotBlank]`
- [ ] Με `required` στο HTML μόνο
- [ ] Στη βάση μόνο
> Ο κανόνας ζει μαζί με τα δεδομένα και ισχύει σε κάθε φόρμα. Το `required` του browser παρακάμπτεται εύκολα.

## Πώς επιτρέπεις μια σελίδα μόνο σε admins;
- [ ] Κρύβεις το link από το μενού
- [x] `#[IsGranted('ROLE_ADMIN')]` στον controller, ή κανόνας `access_control` στο `security.yaml`
- [ ] Ελέγχεις το `$_SESSION['admin']`
- [ ] Βάζεις κωδικό στο URL
> Το να κρύψεις ένα link δεν είναι ασφάλεια. Ο έλεγχος γίνεται στον server, σε κάθε αίτημα.

## Τι ελέγχει ένα functional test στο Symfony;
- [ ] Μία μέθοδο μόνη της
- [x] Ολόκληρο το αίτημα: στέλνει request στην εφαρμογή και ελέγχει το response (status, περιεχόμενο)
- [ ] Μόνο τα templates
- [ ] Την ταχύτητα της βάσης
> Π.χ. `$client->request('GET', '/movies'); $this->assertResponseIsSuccessful();`. Τρέχει με ξεχωριστή βάση για τα tests.
