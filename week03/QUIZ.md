# 📝 Κουίζ · Εβδ. 3: Composer, PSR, δομή κώδικα

## Με PSR-4 και `"App\\": "src/"`, σε ποιο αρχείο είναι η κλάση `App\Task\TaskRepository`;
- [ ] `src/TaskRepository.php`
- [x] `src/Task/TaskRepository.php`
- [ ] `App/Task/TaskRepository.php`
- [ ] `src/task/taskrepository.php`
> Namespace = φάκελος, όνομα κλάσης = όνομα αρχείου. Τα κεφαλαία μετράνε σε Linux.

## Σε μια εφαρμογή, το `composer.lock` μπαίνει στο git.
- [x] Σωστό
- [ ] Λάθος
> Κλειδώνει τις ακριβείς εκδόσεις, ώστε όλοι (και ο server) να έχουν τις ίδιες. Ο φάκελος `vendor/` αντίθετα **δεν** μπαίνει.

## Ποια είναι η διαφορά του `composer install` από το `composer update`;
- [ ] Καμία
- [x] Το `install` εγκαθιστά τις εκδόσεις του `composer.lock`, το `update` ψάχνει νεότερες και ξαναγράφει το lock
- [ ] Το `update` εγκαθιστά μόνο dev πακέτα
- [ ] Το `install` αναβαθμίζει την PHP
> Στον server και στο CI τρέχεις πάντα `install`.

## Ποιες εκδόσεις δέχεται το `"symfony/console": "^7.1"`;
- [ ] Μόνο την 7.1.0
- [x] Από 7.1.0 μέχρι (χωρίς) 8.0.0
- [ ] Από 7.1 και πάνω, μαζί και την 8
- [ ] Μόνο 7.1.x
> Το `^` επιτρέπει minor και patch αναβαθμίσεις, όχι major (που κατά το semver σπάνε τη συμβατότητα).

## Ποιο PSR περιγράφει το στυλ του κώδικα;
- [ ] PSR-4
- [ ] PSR-7
- [x] PSR-12 (και ο διάδοχός του, το PER Coding Style)
- [ ] PSR-15
> Το PSR-4 είναι autoload, το PSR-7 HTTP messages, το PSR-15 middleware. Το στυλ το διορθώνει αυτόματα το PHP CS Fixer.

## Ποιο από τα παρακάτω είναι κακή πρακτική με τις exceptions;
- [ ] Δική σου exception που κληρονομεί από `DomainException`
- [x] `catch (Exception $e) {}` χωρίς τίποτα μέσα
- [ ] `throw new X('μήνυμα', previous: $e)`
- [ ] `finally` για να κλείσεις ένα αρχείο
> Το άδειο catch «καταπίνει» το σφάλμα και δεν μαθαίνεις ποτέ τι έγινε. Ή το χειρίζεσαι, ή το αφήνεις να ανέβει.

## Γιατί περνάς το `previous: $e` όταν τυλίγεις μια exception σε δική σου;
- [ ] Για να μην εμφανιστεί η αρχική
- [x] Για να κρατήσεις την αρχική αιτία και το stack trace της
- [ ] Γιατί είναι υποχρεωτικό
- [ ] Για να τρέξει το `finally`
> Exception chaining: το log δείχνει και το «τι» (π.χ. `TaskNotSaved`) και το «γιατί» (π.χ. `PDOException`).

## «Composition over inheritance» σημαίνει ότι προτιμάς μια κλάση να **έχει** άλλα objects αντί να **κληρονομεί** από αυτά.
- [x] Σωστό
- [ ] Λάθος
> Η κληρονομικότητα δένει σφιχτά γονιό και παιδί. Με composition αλλάζεις κομμάτια (π.χ. έναν logger) χωρίς να πειράξεις την ιεραρχία.

## Τι είναι το dependency injection;
- [ ] Μια βιβλιοθήκη του Composer
- [x] Η κλάση παίρνει απ' έξω (συνήθως στον constructor) ό,τι χρειάζεται, αντί να το φτιάχνει μόνη της με `new`
- [ ] Η χρήση `global` μεταβλητών
- [ ] Η εισαγωγή αρχείων με `require`
> Έτσι στα tests δίνεις ψεύτικο repository ή mailer, και στην παραγωγή το πραγματικό.

## Τι κάνει ένας DI container με autowiring;
- [x] Φτιάχνει μόνος του τα objects, διαβάζοντας τους τύπους στους constructors
- [ ] Αποθηκεύει τα objects στη βάση
- [ ] Κάνει τις κλάσεις `final`
- [ ] Τρέχει τα tests
> Ζητάς `TaskService` και ο container φτιάχνει πρώτα το `TaskRepository` που χρειάζεται. Μην τον περνάς μέσα στις κλάσεις σου (αυτό είναι service locator).
