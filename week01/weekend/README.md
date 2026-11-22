# Εβδ. 1 – Σαββατοκύριακο: Εκσυγχρονισμός ενός παλιού script 🔧

Παίρνεις κώδικα «PHP 5/7 στυλ» και τον κάνεις σύγχρονη PHP 8, με όσα έμαθες αυτή την εβδομάδα.

**Χρόνος:** 1 ώρα.

## Ο παλιός κώδικας
Αντέγραψέ τον στο `week01/weekend/old.php`:
```php
<?php
define('STATUS_ACTIVE', 1);
define('STATUS_BANNED', 2);

class User {
    var $name;
    var $email;
    var $status;
    var $address;

    function User($name, $email, $status, $address = null) {
        $this->name = $name;
        $this->email = $email;
        $this->status = $status;
        $this->address = $address;
    }

    function getStatusLabel() {
        switch ($this->status) {
            case STATUS_ACTIVE: return 'Ενεργός'; break;
            case STATUS_BANNED: return 'Αποκλεισμένος'; break;
            default: return '?';
        }
    }

    function getCity() {
        if ($this->address != null && isset($this->address['city'])) {
            return $this->address['city'];
        }
        return 'Άγνωστη';
    }
}

function filterActive($users) {
    $result = array();
    foreach ($users as $u) {
        if ($u->status == STATUS_ACTIVE) $result[] = $u;
    }
    return $result;
}

function isGmail($email) {
    return strpos($email, '@gmail.com') !== false;
}

$users = array(
    new User('Νίκος', 'nikos@gmail.com', 1, array('city' => 'Αθήνα')),
    new User('Μαρία', 'maria@example.com', 2),
    new User('Γιώργος', 'giorgos@gmail.com', 1),
);

foreach (filterActive($users) as $u) {
    echo $u->name . ' - ' . $u->getStatusLabel() . ' - ' . $u->getCity() . ' - ' . (isGmail($u->email) ? 'gmail' : 'άλλο') . "\n";
}
```
(Ο constructor με το όνομα της κλάσης δεν δουλεύει καν στην PHP 8. Τρέξ' το να δεις.)

## Η αποστολή: `week01/weekend/modern.php`
- [ ] `declare(strict_types=1);`
- [ ] `enum UserStatus: int` με μέθοδο `label()` (αντί για `define` + `switch`)
- [ ] Value objects `Email` (με έλεγχο) και `Address` (readonly, `city`)
- [ ] `final class User` με constructor promotion και `readonly`, με τύπους παντού
- [ ] `?Address` και `$user->address?->city ?? 'Άγνωστη'`
- [ ] `str_ends_with` για το gmail
- [ ] `array_filter` + `fn` αντί για foreach
- [ ] Named arguments εκεί που βοηθούν
- [ ] Ίδια έξοδος με το παλιό
- [ ] Μέτρα: πόσες γραμμές πριν και πόσες μετά;

## Ερωτήσεις για σκέψη
1. Ποια bugs **δεν** μπορούν πια να συμβούν στη νέα εκδοχή;
2. Τι θα γινόταν στο παλιό με `new User('X', 'x', 3)`; Και στο νέο;

## Κλείσιμο
Τσέκαρε το Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 1 – Σ/Κ"`, `git push`. 🎉 Πρώτη εβδομάδα!
