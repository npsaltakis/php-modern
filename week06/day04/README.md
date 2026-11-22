# Εβδ. 6 – Μέρα 4: Forms, validation, security 🛡️

Τα πιο κουραστικά κομμάτια της εβδ. 5 (φόρμες, CSRF, validation, login), εδώ σε λίγες γραμμές.

**Χρόνος:** Θεωρία 20' · Άσκηση 40'

## Θεωρία (20')

### 1. Validation με attributes
```php
use Symfony\Component\Validator\Constraints as Assert;

class Movie
{
    #[ORM\Column(length: 255)]
    #[Assert\NotBlank(message: 'Ο τίτλος είναι υποχρεωτικός')]
    #[Assert\Length(max: 255)]
    public string $title = '';

    #[ORM\Column]
    #[Assert\Range(min: 1888, max: 2100)]
    public int $year = 2000;
}
```
Υπάρχουν και `Email`, `Url`, `Positive`, `Choice`, `UniqueEntity`, και δικά σου constraints.

### 2. Form type
```bash
php bin/console make:form MovieType Movie
```
```php
final class MovieType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('title', TextType::class, ['label' => 'Τίτλος'])
            ->add('year', IntegerType::class, ['label' => 'Χρονιά'])
            ->add('genre', EnumType::class, ['class' => Genre::class, 'label' => 'Είδος'])
            ->add('director', EntityType::class, ['class' => Director::class, 'choice_label' => 'name']);
    }
}
```

### 3. Στον controller
```php
#[Route('/movies/new', name: 'movie_new')]
public function new(Request $request, EntityManagerInterface $em): Response
{
    $movie = new Movie();
    $form = $this->createForm(MovieType::class, $movie);
    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $em->persist($movie);
        $em->flush();
        $this->addFlash('success', 'Η ταινία αποθηκεύτηκε!');

        return $this->redirectToRoute('movie_show', ['id' => $movie->id]);   // PRG
    }

    return $this->render('movie/new.html.twig', ['form' => $form]);
}
```
```twig
{{ form(form) }}   {# ή form_start / form_row / form_end για έλεγχο της εμφάνισης #}
```
✅ Αυτόματα: **CSRF token**, γέμισμα της φόρμας με τις παλιές τιμές, μηνύματα λάθους δίπλα στα πεδία, μετατροπή τύπων (string → int, enum, entity).

### 4. Security: χρήστες και login
```bash
php bin/console make:user              # entity User με email και password
php bin/console make:security:form-login
php bin/console make:migration && php bin/console doctrine:migrations:migrate
```
Δημιουργεί τα πάντα: firewall, login controller, template, logout. Τα passwords γίνονται hash αυτόματα (με `UserPasswordHasherInterface`).

### 5. Ποιος έχει πρόσβαση
```php
#[IsGranted('ROLE_USER')]                       // σε όλο τον controller ή σε μέθοδο
#[Route('/movies/new')]
public function new(): Response {}
```
```yaml
# config/packages/security.yaml
access_control:
    - { path: ^/admin, roles: ROLE_ADMIN }
```
```twig
{% if is_granted('ROLE_USER') %}
    <a href="{{ path('movie_new') }}">+ Νέα ταινία</a>
    Γεια σου {{ app.user.email }} · <a href="{{ path('app_logout') }}">Έξοδος</a>
{% endif %}
```
Για σύνθετους κανόνες («μόνο ο δημιουργός μπορεί να σβήσει») υπάρχουν οι **Voters**.

### 6. Τι γλίτωσες σε σχέση με την εβδ. 5
CSRF, session regenerate, password hashing, «θυμήσου τις τιμές της φόρμας», μηνύματα λάθους, μετατροπές τύπων, access control: **όλα έτοιμα και δοκιμασμένα**.

## Άσκηση (40')
1. Validation attributes στο `Movie` (τίτλος, χρονιά, rating 0–10).
2. `make:form MovieType Movie` και προσαρμογή με labels στα ελληνικά, `EnumType`, `EntityType`.
3. Routes `movie_new` και `movie_edit` (ίδια φόρμα), με flash μηνύματα στο layout.
4. Δοκίμασε κενό τίτλο και χρονιά 1500: δες τα μηνύματα λάθους.
5. Αφαίρεσε το CSRF token από τα DevTools και στείλε τη φόρμα. Τι γίνεται;
6. `make:user` και `make:security:form-login`. Φτιάξε χρήστη με εντολή (`make:command app:create-user` ή fixture με hasher).
7. `#[IsGranted('ROLE_USER')]` στα new / edit, και κουμπιά μόνο για συνδεδεμένους στο Twig.
8. **Bonus:** Voter `MovieVoter`: το «διαγραφή» μόνο για `ROLE_ADMIN`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 4"`, `git push`.
