# Εβδ. 3 – Σαββατοκύριακο: CLI εφαρμογή «Task tracker» ✅

Ενώνεις τα κομμάτια της εβδομάδας σε μια πραγματική εφαρμογή γραμμής εντολών, με το **Symfony Console**: το πρώτο σου άγγιγμα με Symfony.

**Χρόνος:** 1 ώρα.

## Στήσιμο
```bash
cd projects/task-tracker
composer require symfony/console
```

## Οι εντολές
```bash
php bin/app.php task:add "Διάβασμα PHP" --priority=high
php bin/app.php task:list
php bin/app.php task:list --pending
php bin/app.php task:done 2
```

## Η αποστολή
- [ ] `src/Command/AddTaskCommand.php`: `#[AsCommand(name: 'task:add')]`, argument `title`, option `--priority`
- [ ] `ListTasksCommand`: πίνακας με `$io->table()` (id, τίτλος, προτεραιότητα, ✅/⬜)
- [ ] `CompleteTaskCommand`: δέχεται id και δείχνει φιλικό μήνυμα αν δεν υπάρχει (`TaskNotFound`)
- [ ] Τα commands δέχονται το `TaskService` στον **constructor** (DI!)
- [ ] `bin/app.php`: composition root + `Application` + `add()` για κάθε command
- [ ] Τα tasks αποθηκεύονται σε `var/tasks.json` (βάλε το `var/` στο `.gitignore`)
- [ ] `Priority` από string με `Priority::tryFrom()` και καθαρό μήνυμα για άκυρη τιμή
- [ ] `composer cs` χωρίς λάθη

Σκελετός ενός command:
```php
#[AsCommand(name: 'task:add', description: 'Προσθέτει task')]
final class AddTaskCommand extends Command
{
    public function __construct(private TaskService $tasks)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addArgument('title', InputArgument::REQUIRED)
             ->addOption('priority', 'p', InputOption::VALUE_REQUIRED, default: 'normal');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        // ...
        $io->success('Προστέθηκε!');
        return Command::SUCCESS;
    }
}
```
(Εδώ το `extends Command` είναι σωστό: είναι σημείο επέκτασης που το σχεδίασε το framework γι' αυτό.)

## Για σκέψη
Πόσες κλάσεις άλλαξες για να προσθέσεις CLI; Ιδανικά **καμία** από το `Domain/` ή το `Storage/`. Αυτό είναι το κέρδος από τα interfaces και το DI.

## Κλείσιμο
Τσέκαρε το Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 3 – Σ/Κ: Task tracker"`, `git push`.
