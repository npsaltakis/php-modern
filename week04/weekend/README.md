# Εβδ. 4 – Σαββατοκύριακο: Tests, PHPStan max και CI στο Task tracker 🟢

Το task-tracker γίνεται project «επαγγελματικού επιπέδου»: με tests, αυστηρή ανάλυση, και έλεγχο σε κάθε push.

**Χρόνος:** 1 ώρα.

## 1. Ποιότητα (30')
- [ ] Τουλάχιστον **15 tests**, όλα πράσινα
- [ ] Tests και για τα commands, με `CommandTester` του Symfony Console:
  ```php
  $tester = new CommandTester(new AddTaskCommand($service));
  $tester->execute(['title' => 'Test', '--priority' => 'high']);
  self::assertStringContainsString('Προστέθηκε', $tester->getDisplay());
  ```
- [ ] PHPStan `level: max`, 0 λάθη (χωρίς baseline!)
- [ ] Rector `--dry-run` χωρίς προτάσεις
- [ ] PHP CS Fixer χωρίς αλλαγές
- [ ] `composer check` πράσινο

## 2. CI με GitHub Actions (20')
`.github/workflows/task-tracker.yml` στη **ρίζα** του repo:
```yaml
name: task-tracker
on:
  push:
    paths: ['projects/task-tracker/**']
jobs:
  check:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: projects/task-tracker
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.5'
          coverage: none
      - run: composer install --no-progress
      - run: composer check
```
- [ ] Push και δες το ✅ στο tab «Actions» του GitHub
- [ ] Χάλασε σκόπιμα ένα test, κάνε push, και δες το ❌. Μετά διόρθωσέ το.

## 3. README του project (10')
`projects/task-tracker/README.md`: τι κάνει, πώς τρέχει, πώς τρέχουν τα tests, και ποιες αρχές εφάρμοσες (DI, interfaces, value objects).

## Για σκέψη
Κάνε ένα μεγάλο refactor, π.χ. άλλαξε το JSON storage σε SQLite. Πόσο σίγουρος νιώθεις, χάρη στα tests;

## Κλείσιμο
Τσέκαρε το Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 4 – Σ/Κ: CI"`, `git push`.
