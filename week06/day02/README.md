# Εβδ. 6 – Μέρα 2: Twig και services με autowiring 🧩

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Twig: templates με αυτόματο escaping
```php
return $this->render('movie/index.html.twig', ['movies' => $movies]);
```
```twig
{# templates/movie/index.html.twig #}
{% extends 'base.html.twig' %}

{% block title %}Ταινίες{% endblock %}

{% block body %}
    <h1>Ταινίες ({{ movies|length }})</h1>

    {% for movie in movies %}
        <article>
            <h2><a href="{{ path('movie_show', {id: movie.id}) }}">{{ movie.title }}</a></h2>
            <p>{{ movie.year }} · ⭐ {{ movie.rating|number_format(1, ',') }}</p>
            {% if movie.rating >= 8 %}<span>🔥 Top</span>{% endif %}
        </article>
    {% else %}
        <p>Δεν υπάρχουν ταινίες.</p>
    {% endfor %}
{% endblock %}
```
- `{{ }}` εμφανίζει τιμή **με escaping αυτόματα** (τέλος στο `e()`!), `{% %}` είναι λογική, `{# #}` σχόλιο
- `movie.title` δοκιμάζει μόνο του property, `title()`, `getTitle()`, `isTitle()`
- Filters: `|upper`, `|date('d/m/Y')`, `|length`, `|default('—')`, `|raw` (⚠️ χωρίς escaping, σπάνια!)
- `path('route_name', {...})`: URLs από το **όνομα** του route, ποτέ καρφωτά

### 2. Layout με blocks
`base.html.twig` με `{% block body %}{% endblock %}`, και κάθε σελίδα κάνει `{% extends %}`. Κοινά κομμάτια: `{% include 'movie/_card.html.twig' with {movie: m} %}`.

### 3. Services: η δική σου λογική
Κάθε κλάση στο `src/` είναι **αυτόματα service** (`config/services.yaml`: `autowire: true`, `autoconfigure: true`).
```php
namespace App\Service;

final readonly class MovieRanking
{
    public function __construct(private MovieRepository $movies) {}

    /** @return list<Movie> */
    public function top(int $limit = 5): array { /* ... */ }
}
```
```php
// Στον controller: το ζητάς και το παίρνεις
public function index(MovieRanking $ranking): Response
{
    return $this->render('movie/index.html.twig', ['movies' => $ranking->top()]);
}
```
Αυτό είναι το **autowiring** της εβδ. 3, Μ5: το container διαβάζει τους τύπους του constructor και φτιάχνει όλο το δέντρο μόνο του.

### 4. Interfaces και ρυθμίσεις
```yaml
# config/services.yaml
services:
    App\Domain\PosterProvider: '@App\Infrastructure\FakePosterProvider'

    App\Service\Greeter:
        arguments:
            $siteName: '%env(SITE_NAME)%'   # από το .env
```
Όταν **μία** κλάση υλοποιεί ένα interface, το Symfony το συνδέει μόνο του. Υπάρχει και το attribute `#[Autowire('%env(SITE_NAME)%')]` πάνω στην παράμετρο.

```bash
php bin/console debug:container MovieRanking   # πώς φτιάχνεται ένα service
php bin/console debug:autowiring Poster        # τι μπορείς να ζητήσεις
```

### 5. Controllers λεπτοί, services «χοντρά»
✅ Ο controller: διαβάζει το request → καλεί service → επιστρέφει response. Η λογική πάει στα services, όπου γίνεται test χωρίς HTTP.

## Άσκηση (40')
1. `base.html.twig` με απλό CSS, μενού (Αρχική, Ταινίες), και `{% block body %}`.
2. `movie/index.html.twig` με `for` / `else`, `path()`, filters, και partial `_card.html.twig`.
3. `movie/show.html.twig`.
4. Βάλε σε τίτλο ταινίας `<script>alert(1)</script>` και επιβεβαίωσε ότι το Twig το κάνει escape.
5. Service `App\Service\MovieCatalog` με τις ταινίες (array προς το παρόν), μεθόδους `all()`, `find(int $id): ?Movie`, `byGenre(Genre $g)`. Ο controller το παίρνει με autowiring.
6. Interface `PosterProvider` και `FakePosterProvider`. Χρησιμοποίησέ το μέσα στο `MovieCatalog`.
7. `SITE_NAME` στο `.env`, περασμένο σε service με `#[Autowire]`, και εμφανισμένο στο layout.
8. **Bonus:** δικό σου Twig filter `|stars` (8.1 → ★★★★☆) με `#[AsTwigFilter]` πάνω σε μέθοδο service.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 2"`, `git push`.
