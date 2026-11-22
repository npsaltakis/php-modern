# Εβδ. 5 – Σαββατοκύριακο: Μικρή web app «Ταινίες» χωρίς framework 🎬

Ενώνεις όλη την εβδομάδα: router, controllers, PDO, repository, ασφάλεια, patterns. Την επόμενη εβδομάδα θα φτιάξεις **την ίδια** σε Symfony, και θα δεις τι σου γλιτώνει το framework.

**Χρόνος:** 1 ώρα · **URL:** https://movies.php-modern.ddev.site

## Λειτουργίες
- [ ] `GET /`: λίστα ταινιών με ταξινόμηση (`?sort=rating|year|title`, Strategy) και φίλτρο είδους (`?genre=drama`, enum)
- [ ] `GET /movies/{id}`: σελίδα ταινίας (404 αν δεν υπάρχει)
- [ ] `GET /movies/new` + `POST /movies`: φόρμα προσθήκης, μόνο για συνδεδεμένους
- [ ] `GET /login`, `POST /login`, `POST /logout`

## Ελέγχος ποιότητας
- [ ] Όλα τα αιτήματα περνούν από το `public/index.php`
- [ ] Prepared statements παντού
- [ ] `e()` σε **κάθε** έξοδο στα templates
- [ ] CSRF token σε **κάθε** POST φόρμα
- [ ] `password_hash` / `password_verify` και `session_regenerate_id` στο login
- [ ] Validation με DTO `CreateMovieRequest` και μηνύματα λάθους στη φόρμα (με τις παλιές τιμές συμπληρωμένες)
- [ ] Post / Redirect / Get μετά από επιτυχές POST (για να μην ξαναστέλνεται η φόρμα με F5)
- [ ] Controllers με DI (repository, auth) από έναν μικρό container
- [ ] Κεντρικός exception handler: φιλική σελίδα 500, λεπτομέρειες στο log
- [ ] Tests: router (404/405), validation, `InMemoryMovieRepository`
- [ ] PHPStan max, CS Fixer

## Δομή
```
projects/movies-web/
├── public/index.php
├── config/ (container.php, routes.php)
├── src/
│   ├── Http/ (Router, Request, Response, Csrf)
│   ├── Controller/
│   ├── Domain/ (Movie, Genre, MovieRepository)
│   ├── Infrastructure/ (PdoMovieRepository, Database)
│   └── Auth/
├── templates/
├── migrations/
└── tests/
```

## Για σκέψη (κράτα σημειώσεις για την επόμενη εβδομάδα)
Γράψε τι σου πήρε τον **περισσότερο** χρόνο: router, φόρμες, validation, ασφάλεια, DI; Αυτά ακριβώς τα δίνει έτοιμα το Symfony.

## Κλείσιμο
Τσέκαρε το Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 5 – Σ/Κ: Ταινίες χωρίς framework"`, `git push`.
