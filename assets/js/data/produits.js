/* Catalogue : modifiez ici les produits et les prix (FCFA).
   ATTENTION : tous les prix sont des EXEMPLES, à remplacer par les vrais tarifs. */
const CATEGORIES_DEFAUT = [
  "Burgers", "Sandwichs", "Pizzas", "Plats sénégalais",
  "Poulet", "Frites et accompagnements", "Desserts", "Boissons"
];
const PRODUITS_DEFAUT = [
  {"id": 1, "nom": "Burger Niam", "categorie": "Burgers", "prix": 3000, "description": "Steak de bœuf, cheddar, salade, tomate et sauce maison.", "image": "assets/images/burger niam.jpg", "populaire": true, "disponible": true},
  {"id": 2, "nom": "Double Cheese", "categorie": "Burgers", "prix": 4000, "description": "Deux steaks, double cheddar, oignons et cornichons.", "image": "assets/images/double cheese.jpg", "populaire": true, "disponible": true},
  {"id": 3, "nom": "Burger Poulet Croustillant", "categorie": "Burgers", "prix": 3000, "description": "Filet de poulet pané, salade et mayonnaise.", "image": "assets/images/burger poulet.jpg", "populaire": false, "disponible": true},
  {"id": 4, "nom": "Sandwich Poulet", "categorie": "Sandwichs", "prix": 2000, "description": "Pain frais, poulet grillé, crudités et sauce blanche.", "image": "assets/images/sandwich poulet.jpg", "populaire": false, "disponible": true},
  {"id": 5, "nom": "Sandwich Viande", "categorie": "Sandwichs", "prix": 2500, "description": "Viande hachée assaisonnée, oignons et frites.", "image": "assets/images/chandwich viande.jpg", "populaire": false, "disponible": true},
  {"id": 6, "nom": "Chawarma", "categorie": "Sandwichs", "prix": 2000, "description": "Galette garnie de viande marinée et crudités.", "image": "assets/images/chawarma.jpg", "populaire": true, "disponible": true},
  {"id": 7, "nom": "Pizza Margherita", "categorie": "Pizzas", "prix": 4000, "description": "Sauce tomate, mozzarella et basilic.", "image": "assets/images/pizza margharita.jpg", "populaire": false, "disponible": true},
  {"id": 8, "nom": "Pizza Poulet", "categorie": "Pizzas", "prix": 5000, "description": "Mozzarella, poulet, poivrons et oignons.", "image": "assets/images/pizza poulet.jpg", "populaire": false, "disponible": true},
  {"id": 9, "nom": "Pizza Niam Spéciale", "categorie": "Pizzas", "prix": 6000, "description": "Viande, poulet, olives, poivrons et mozzarella.", "image": "assets/images/pizza niam specialise.jpg", "populaire": true, "disponible": true},
  {"id": 10, "nom": "Thiéboudienne", "categorie": "Plats sénégalais", "prix": 2500, "description": "Riz au poisson et légumes mijotés.", "image": "assets/images/Senegalese food Thieboudienne.jpg", "populaire": true, "disponible": true},
  {"id": 11, "nom": "Yassa Poulet", "categorie": "Plats sénégalais", "prix": 2500, "description": "Poulet mariné au citron, oignons confits et riz blanc.", "image": "assets/images/Yassa Poulet Facile et Pas Cher.jpg", "populaire": true, "disponible": true},
  {"id": 12, "nom": "Mafé", "categorie": "Plats sénégalais", "prix": 2500, "description": "Viande en sauce à l'arachide servie avec du riz.", "image": "assets/images/MAFÉ.jpg", "populaire": false, "disponible": true},
  {"id": 13, "nom": "Quart de poulet grillé", "categorie": "Poulet", "prix": 2500, "description": "Cuisse marinée et grillée.", "image": "assets/images/CHEKEN  🍗 (1).jpg", "populaire": false, "disponible": true},
  {"id": 14, "nom": "Ailes épicées (6 pièces)", "categorie": "Poulet", "prix": 2500, "description": "Ailes croustillantes à la sauce pimentée.", "image": "assets/images/ziles 6pieces.jpg", "populaire": false, "disponible": true},
  {"id": 15, "nom": "Poulet entier", "categorie": "Poulet", "prix": 7000, "description": "À partager, avec sauce au choix.", "image": "assets/images/poulet entier.jpg", "populaire": false, "disponible": true},
  {"id": 16, "nom": "Frites", "categorie": "Frites et accompagnements", "prix": 1000, "description": "Portion de frites dorées.", "image": "assets/images/frites.jpg", "populaire": false, "disponible": true},
  {"id": 17, "nom": "Alloco", "categorie": "Frites et accompagnements", "prix": 1000, "description": "Bananes plantains frites.", "image": "assets/images/allaco.jpg", "populaire": false, "disponible": true},
  {"id": 18, "nom": "Salade fraîche", "categorie": "Frites et accompagnements", "prix": 1500, "description": "Laitue, tomate, concombre et vinaigrette.", "image": "assets/images/salade fraiche.jpg", "populaire": false, "disponible": true},
  {"id": 19, "nom": "Thiakry", "categorie": "Desserts", "prix": 1000, "description": "Couscous de mil au lait caillé sucré.", "image": "assets/images/Tiakri.jpg", "populaire": false, "disponible": true},
  {"id": 20, "nom": "Gâteau au chocolat", "categorie": "Desserts", "prix": 1500, "description": "Part moelleuse au chocolat.", "image": "assets/images/Chocolate Fudge Cake with Ganache 🍫🍰.jpg", "populaire": false, "disponible": true},
  {"id": 21, "nom": "Glace (2 boules)", "categorie": "Desserts", "prix": 1000, "description": "Parfums au choix.", "image": "assets/images/glace .jpg", "populaire": false, "disponible": true},
  {"id": 22, "nom": "Jus de bissap", "categorie": "Boissons", "prix": 500, "description": "Infusion d'hibiscus bien fraîche.", "image": "assets/images/Bissap.jpg", "populaire": false, "disponible": true},
  {"id": 23, "nom": "Jus de bouye", "categorie": "Boissons", "prix": 500, "description": "Jus onctueux de pain de singe.", "image": "assets/images/Jus de bouye (pain de singe, baobab).jpg", "populaire": false, "disponible": true},
  {"id": 24, "nom": "Soda 33 cl", "categorie": "Boissons", "prix": 500, "description": "Boisson gazeuse fraîche.", "image": "assets/images/soda .jpg", "populaire": false, "disponible": true},
  {"id": 25, "nom": "Eau minérale 50 cl", "categorie": "Boissons", "prix": 300, "description": "Bouteille d'eau.", "image": "assets/images/eau.jpg", "populaire": false, "disponible": true},
];
