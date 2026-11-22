# 🐘 php-modern

A free, hands-on course for getting back up to speed with PHP: **everything that changed from PHP 8.0 to 8.6**, **programming best practices** (clean code, SOLID, testing, static analysis, security) and finally **Symfony**. 6 weeks, 1 hour a day.

> 🇬🇷 The lessons are written in **Greek**, with English technical terms where you'll meet them at work. The code, the tooling and this documentation are in English.

🔄 **Updated often:** new PHP and Symfony releases, fixes, and extra exercises. PHP 8.6 (released 19 Nov 2026) is covered in an extra lesson in week 2. Star or watch the repo to follow along.

---

## 📅 The curriculum

| Week | Topic | What you build |
|---|---|---|
| 1 | **PHP 8.0 – 8.1:** `strict_types`, union types, named arguments, `match`, `?->`, constructor promotion, `readonly`, enums, first-class callables, attributes | Modernise a "PHP 5 style" script |
| 2 | **PHP 8.2 – 8.6:** `readonly` classes, DNF types, `#[\Override]`, typed constants, property hooks, asymmetric visibility, `array_find`, pipe `\|>`, `clone` with, `#[\NoDiscard]`, and in 8.6 partial application `?`, `clamp()`, `SortDirection`, `Duration` | Value objects (`Money`, `Email`, `Cart`) |
| 3 | **Composer, PSR, structure:** PSR-4 autoloading, PER coding style, exceptions, interfaces and composition, dependency injection | CLI "Task tracker" with Symfony Console |
| 4 | **Best practices:** clean code, SOLID, DRY/KISS/YAGNI, PHPUnit, PHPStan, Rector | Tests, PHPStan max and CI for the Task tracker |
| 5 | **Web, database, security:** PDO and repositories, XSS/CSRF/passwords, front controller and router, design patterns, Xdebug and performance | "Movies" web app with no framework |
| 6 | **Symfony:** routing, Twig, services and autowiring, Doctrine, forms, validation, security, tests | The same "Movies" app in Symfony |

Every week has 5 lessons plus a weekend project, plus an extra PHP 8.6 lesson (37 in total). Each lesson is **20 minutes of theory** with examples and **40 minutes of exercise**. Every PHP 8.2 – 8.5 example has been run on PHP 8.5.12, and every 8.6 example on PHP 8.6.0. Every week closes with a **quiz** (true/false and multiple choice, with explanations) in `weekXX/QUIZ.md`.

---

## 🚀 Quick start

| I want to… | Open |
|---|---|
| see where I am | **https://php-modern.ddev.site** (dashboard) |
| mark a day as done | click the checkbox on the dashboard or at the end of a lesson |
| test myself on a week | the «📝 Κουίζ εβδομάδας» link under each week on the dashboard (best score is remembered) |
| look up a term | **https://php-modern.ddev.site/glossary.html** (87 terms, searchable) |
| run an exercise | `ddev php week01/day01/exercise.php` |
| open the week 5 web app | **https://movies.php-modern.ddev.site** (`projects/movies-web/public`) |
| open the week 6 Symfony app | **https://symfony.php-modern.ddev.site** (`projects/movies-symfony/public`) |

🌙 / ☀️ The button in the bottom-right corner switches between dark and light mode and remembers your choice.

## 🛠️ Setup

You need [DDEV](https://ddev.com) (Docker-based local environment), Git and Node.js.

```bash
git clone https://github.com/npsaltakis/php-modern.git
cd php-modern
npm install          # only for rebuilding the HTML pages
ddev start           # PHP 8.5, MariaDB, Composer, Node
ddev php -v          # PHP 8.5.x
ddev exec php8.6 -v  # PHP 8.6 is available too (for the extra lesson)
```

Then open **https://php-modern.ddev.site**.

**Running exercises:** `ddev php week01/day01/exercise.php` from the repo root, or in the browser at `https://php-modern.ddev.site/week01/day01/exercise.php`.

**Projects (week 3 onwards):** work inside the container, where `composer`, `php` and `vendor/bin/*` run normally:
```bash
ddev ssh
cd projects/task-tracker
composer install
```
(`ddev composer` from the host always runs at the repo root, not in subfolders.)

**After editing a lesson:** `npm run site` (or `ddev exec npm run site`) rebuilds the HTML pages. Ticking a checkbox on the site does this automatically.

**Without DDEV** (e.g. WAMP/XAMPP): clone into your web root, run `npm install`, and open `http://localhost/php-modern/`. The checkboxes work too, as long as Node.js is installed. ⚠️ Week 2 needs **PHP 8.4** (**8.5** for lesson 5 and the weekend project, **8.6** for the extra lesson 6). Weeks 3 – 6 work on 8.4.

## 📂 Structure

```
php-modern/
├── PROGRAM.md              ← the curriculum with checkboxes (source of truth for progress)
├── GLOSSARY.md             ← the glossary (→ glossary.html)
├── index.html              ← dashboard (generated)
├── week01/
│   ├── day01/
│   │   ├── README.md       ← theory + exercise
│   │   ├── index.html      ← the same lesson for the browser (generated)
│   │   └── exercise.php    ← your solution
│   └── … weekend/
├── week02/ … week06/
├── projects/
│   ├── task-tracker/       ← weeks 3–4: CLI app with Composer, tests, PHPStan
│   ├── movies-web/         ← week 5: web app without a framework
│   └── movies-symfony/     ← week 6: the same app in Symfony
├── api/toggle.php          ← saves checkbox ticks to PROGRAM.md and rebuilds the site
├── tools/                  ← site generator (Markdown → HTML), styles, dark mode
└── .ddev/                  ← DDEV config, incl. hosts for the week 5 and 6 apps
```

💡 Exercises are called `exercise.php` (not `index.php`) so the web server opens the lesson page (`index.html`) in each day's folder.

## 🔁 Daily routine
```bash
git pull
# … read the lesson, write the exercise …
git add .
git commit -m "Week 1 – Day 1"
git push
```
Not committed: `node_modules/`, `vendor/` (rebuild with `npm install` / `composer install`) and `.env.local`.

## 🤝 Contributing

Found a mistake or something unclear? Open an issue or a pull request. Lesson sources are the `README.md` files inside each `weekXX/dayYY/` folder; run `npm run site` to regenerate the HTML.

## 📚 Further reading

[PHP release notes](https://www.php.net/releases/) · [Supported versions](https://www.php.net/supported-versions.php) · [PHP: The Right Way](https://phptherightway.com) · [php.watch](https://php.watch/versions) · [Symfony docs](https://symfony.com/doc/current/index.html)
