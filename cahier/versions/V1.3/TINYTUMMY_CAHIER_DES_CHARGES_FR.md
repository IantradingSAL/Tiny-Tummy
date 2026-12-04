---
title: "Tiny Tummy — Cahier des charges"
version: "V1.3"
date: "01/12/2026"
lang: fr
---

# Tiny Tummy — Cahier des charges / Protocole du système

**Version V1.3 — 01/12/2026** · remplace la V1.2 du 18/11/2026

Ce document décrit, en termes simples, **comment la plateforme Tiny Tummy
fonctionne de bout en bout** : le site public, l'Espace famille et le tableau
de bord des opérations — qui fait quoi, où circulent les données et quelles
règles le système applique. Il complète l'aide intégrée (bouton **Ask me** sur
chaque page), qui explique chaque page au fil de l'utilisation.

## Suivi des versions

| Version | Période | Date de mise en service |
|---|---|---|
| V1.0 | version de référence (lancement de la plateforme) | 28/08/2026 |
| V1.1 | 01/11/2026 – 18/11/2026 | 18/11/2026 |
| V1.2 | 18/11/2026 – 30/11/2026 — outils de travail du tableau de bord, traçabilité complète, scan des factures, fiche fournisseur, rôles et accès aux pages, RGPD pour les noms des enfants | 18/11/2026 |
| V1.3 | 01/12/2026 — boutique en ligne connectée : commandes, clients et produits Shopify dans le tableau de bord ; commandes en ligne transmises automatiquement aux Commandes ; Acheter en ligne sur le site | 01/12/2026 |

Aucune modification n'a été enregistrée en septembre et octobre 2026.
**Numérotation retenue.** Une version par mois comportant des modifications
(V1.2, V1.3…) ; un nouvel ensemble de modules ouvre une version majeure (V2.0).
Le tableau de bord (Système → *Cahier des charges*) propose toujours la
dernière version ; chaque version antérieure y reste disponible et peut redevenir la
version en vigueur (voir Partie C).

Le détail daté de chaque version est en annexe (**Historique des versions**).
Seules les évolutions durables du système y figurent : les corrections
ponctuelles (une commande, un client, une facture particulière) n'y sont pas
reprises.

---

# Partie A — Ce qui a changé depuis la V1.0 (28/08/2026)

**Nouveau en V1.3 — boutique en ligne (Shopify)**

- **La boutique en ligne est reliée au tableau de bord** : les commandes,
  clients et produits de la boutique Shopify (tinytummylb.com) sont
  synchronisés toutes les 30 minutes dans une nouvelle page, *Ventes →
  Boutique Shopify*, avec vues Liste, filtres, totaux et CSV (01/12/2026, #16).
- **Accès protégé** : la page demande la permission *Boutique Shopify* et un
  code d'accès du personnel ; les données sont en lecture seule et restent
  sur le serveur (01/12/2026, #16).
- **Ask me** répond aux questions Shopify : commandes du jour, à expédier,
  clients, produits en rupture, une commande par son numéro (01/12/2026, #16).
- **Les commandes en ligne arrivent directement dans le circuit** : Shopify
  prévient le serveur dès qu'une commande est passée, et elle apparaît dans
  *Ventes → Commandes* en attente de confirmation, ses articles rattachés aux
  recettes, avec un son, un message et une alerte sur l'ordinateur
  (01/12/2026, #17).
- **Chaque produit Shopify est relié à sa recette** (Recettes · BOM), ou une
  recette est créée à partir de lui en un clic (01/12/2026, #17) ; depuis le
  01/12/2026, chaque produit actif est relié automatiquement (#18).
- **Comptes famille et annuaire des médecins** : les parents ajoutent leurs
  enfants, trouvent un médecin validé par nom, zone ou distance, le
  contactent par WhatsApp ou téléphone et partagent le dossier d'un enfant ;
  les médecins ont leur propre espace avec leurs patients et ajoutent notes,
  croissance, vaccins et allergies (01/12/2026, #24).
- **Un dossier enfant professionnel** : courbes de croissance OMS avec
  percentiles, allergies et pathologies structurées depuis des listes de choix,
  visites avec notes et fichiers calendrier, vaccins, étapes du développement
  et un tableau de bord médecin (02/12/2026, #30).
- **Analytique** : tableau de bord des ventes, valeur vie client (LTV) et
  coût d'acquisition (CAC), coûts par produit et compte de résultat mensuel,
  TVA, factures fiscales numérotées avec un formulaire client pour les
  coordonnées de facturation, et un rapport complet imprimable (01/12/2026, #25).
- **Factures payées par carte** : chaque facture fiscale a un lien de
  paiement à envoyer par WhatsApp ; le client paie par carte sur la page
  sécurisée de MontyPay (le prestataire de paiement agréé) et la facture
  passe *payée* toute seule ; un paiement reçu autrement est marqué payé à la
  main (04/12/2026, #33).
- **Finance (la comptabilité)** : nouvelle page Argent → Finance : exercice
  fiscal et numérotation des documents réglés dans le tableau de bord,
  factures, avoirs (total ou partiel, TVA annulée), corrections (avoir +
  nouvelle facture avec les mêmes données), proformas, paiements partiels,
  recouvrement avec relances par email, journal en partie double avec grand
  livre, balance, compte de résultat, bilan et déclaration de TVA, clôture
  et verrouillage du mois, paie avec la CNSS et ratios de performance
  (04/12/2026, #33).
- **Fiche client et relevé de compte** : Finance → Clients montre ce que
  chaque client a été facturé, a payé et doit encore, avec les crédits non
  utilisés (paiements d'avance) qui peuvent être imputés sur des factures,
  et un relevé de compte avec solde progressif pour toute période, à
  imprimer ou envoyer par email ; les parts CNSS peuvent être un % du
  salaire ou un montant fixe (04/12/2026, #33).
- **Les commandes de la boutique comptent comme factures** : chaque
  commande non annulée apparaît dans Finance comme une facture au numéro de
  la commande, sur la fiche client et le relevé ; les commandes payées sont
  soldées, celles en attente restent à encaisser ; une facture fiscale
  numérotée TT peut être émise depuis une commande (04/12/2026, #34).
- **Numéro client** : chaque client a un numéro permanent (CU-000001…),
  affiché dans Clients, sur les relevés et les factures imprimées, et
  recherchable (04/12/2026, #35).
- **Documents professionnels** : factures, avoirs, proformas et relevés
  portent le logo dans une mise en page à l'image de la marque, avec un
  encadré Montant dû et un tampon de paiement (04/12/2026, #35).
- **Acheter en ligne sur le site** : le menu affiche les produits en direct de
  la boutique avec leurs prix et un bouton *Acheter en ligne* vers le paiement
  Shopify ; WhatsApp reste disponible (01/12/2026, #17).

**Nouveau en V1.2 — travailler dans le tableau de bord**

- **Chaque clic est enregistré** : chaque clic, chaque champ modifié et
  chaque page ouverte est inscrit au Journal d'activité avec la personne, la
  date et l'heure (18/11/2026).
- **Une vue Liste et des filtres sur chaque page**, avec colonnes triables,
  nombre de lignes et export CSV ; davantage de filtres sur le Stock
  (18/11/2026).
- **Vues enregistrées** : toute combinaison de filtres peut être nommée,
  réappliquée en un clic et devenir la vue par défaut de sa page (18/11/2026).
- **Page d'accueil personnelle** : chacun choisit la page sur laquelle
  s'ouvre le tableau de bord (18/11/2026).
- **Menu** réorganisé : groupes repliables, favoris par personne, *Trouver
  une page* (Ctrl K), seulement les pages auxquelles la personne a accès
  (18/11/2026).

**Site web**

- Nouveau design sur toutes les pages publiques : logo de la marque en
  en-tête et en pied de page, icônes au trait, affichage adapté au téléphone
  (13/11/2026, #5).
- Page d'accueil : section et bouton *Espace famille* (13/11/2026, #7).
- Assistant **Ask me** sur chaque page (d'abord appelé *Aide*) : explique la
  page et répond aux questions, avec WhatsApp en recours (13/11/2026, #8 ;
  renommé le 18/11/2026).
- Un seul numéro de contact partout : +961 70 341 002 (13/11/2026, #10).

**Espace famille (nouveau)**

- Un *carnet de santé* pour chaque enfant, relié à la cuisine : journal
  alimentaire avec ingrédients et lot de fabrication, aliments goûtés, étapes
  de diversification, croissance, album photo, vaccins et notes du médecin
  (13/11/2026, #5).
- Lien privé pour le médecin, par enfant, avec expiration et révocation
  (13/11/2026, #5–#6).
- Thème rose pour une fille, bleu pour un garçon (13/11/2026, #9).

**Tableau de bord des opérations**

- Commandes : tableau par étape (Passée → Livrée), vues kanban et liste ;
  étapes de cuisine attribuées automatiquement à la confirmation
  (13/11/2026, #1).
- Expédition et livraison : livreur le moins occupé proposé, expédition en
  un geste, liste des livreurs (13/11/2026, #2).
- Stock : liste « à traiter » et réapprovisionnement automatique sous le
  minimum (13/11/2026, #3).
- Stock : **journal des mouvements** (reçu, utilisé par une commande,
  inventaire ±, mis au rebut) avec date, lot, commande, personne et coût ;
  vue **Liste** avec saisie des comptages, et **Rapport** de consommation
  par article, commande, personne, jour ou mois (18/11/2026).
- Alerte **STOP** allergie quand une commande contient un allergène de
  l'enfant (13/11/2026, #5).
- Refonte Équipe & Accès ; même design sur toutes les pages du tableau de
  bord (13/11/2026, #1, #4).
- **Cahier des charges** dans le tableau de bord (groupe Système), en
  français et en anglais, version en vigueur et toutes les versions
  antérieures, en cartes ou en liste, pour les personnes qui y ont accès
  (18/11/2026).
- **Ask me** pour le personnel : répond aux questions sur l'activité en cours
  (mes commandes, livrées aujourd'hui, à préparer, un client, un article, un
  numéro de commande) et ouvre la bonne page, commande, fiche client ou
  article (18/11/2026).

**Nouveau en V1.2 — réception, fournisseurs, accès (18/11/2026, #11)**

- **Scanner la facture du fournisseur** à l'arrivée des marchandises (photo
  ou PDF) : le formulaire de facture se remplit seul — fournisseur, numéro,
  dates, chaque ligne avec quantité, coût, lot et péremption — et la
  validation met tout en stock.
- **Plusieurs lignes d'un coup** : un seul numéro de facture pour tous ses
  articles, saisis dans un tableau ou collés depuis Excel ou une liste ;
  articles choisis dans une liste déroulante des articles existants, pour ne
  jamais créer deux fois le même article (*Carot* est reçu comme *Carrots*) ;
  un article vraiment nouveau est créé après confirmation.
- **Emplacement de rangement rempli automatiquement** pour chaque lot reçu.
- **Une fiche par fournisseur** : relevé de compte avec solde progressif,
  paiements (aussi partiels), factures, articles fournis avec évolution des
  prix, coordonnées, ancienneté du solde ; relevé imprimable.
- **Équipe & accès** : création de rôles ; accès à chaque page par rôle et
  par personne (les nouvelles pages apparaissent automatiquement) ;
  permissions par personne.

**Sécurité / données**

- Données des familles séparées par famille en base ; les données réservées
  au personnel ne sont plus lisibles par un parent connecté (13/11/2026, #6).
- **Noms des enfants (RGPD)** : visibles seulement par les personnes ayant
  l'accès *et* ayant signé l'engagement de confidentialité ; les autres
  voient un code ; les allergies restent visibles pour la sécurité des
  aliments (18/11/2026, #11).

---

# Partie B — Le système aujourd'hui (V1.3)

## 1. Ce qu'est le système

Une plateforme à trois visages, servie en pages web statiques ; données,
connexion et stockage des fichiers chez Supabase (Postgres + Auth + Storage) :

- **Site public** — Accueil, Menu, Pourquoi nous, Comment ça marche, Contact.
  Les commandes passent par WhatsApp.
- **Boutique en ligne** — la boutique Shopify (tinytummylb.com), où les
  clients commandent et paient en ligne ; ses commandes, clients et
  produits sont lus par le tableau de bord (section 12).
- **Espace famille** — l'espace des parents : le dossier alimentaire et de
  croissance de chaque enfant, partagé avec son médecin.
- **Tableau de bord des opérations** — l'outil du personnel pour toute
  l'activité : commandes, cuisine, recettes, stock, achats, livraison, qualité
  (ISO 22000), réclamations, équipe et accès.

Les enregistrements propres du tableau de bord (commandes, cuisine, recettes,
stock…) sont conservés dans le navigateur jusqu'à la connexion de ses tables ;
les données de la boutique en ligne sont conservées sur le serveur (section
12). Le tableau de bord démarre sans activité d'exemple : seule la
configuration (recettes, ingrédients, lots, fournisseurs, équipe, rôles,
checklist ISO, programmes, livreurs) est présente.

## 2. Site public

- **Menu** : purées (dès 6 mois), finger food (dès 7 mois) et gâteaux, avec
  filtres par catégorie. Produits, prix, photos et disponibilité sont ceux de la
  boutique en ligne (Shopify), lus en direct ; si elle est injoignable, le
  catalogue intégré s'affiche. Un produit sans prix n'affiche
  simplement pas de prix.
- **Commande** : **Acheter en ligne** sur chaque produit — directement vers le
  paiement Shopify pour un produit à une seule option, vers sa page produit pour
  choisir l'option sinon ; *Épuisé* s'il n'est pas disponible — ou par WhatsApp.
  Commande avant 15 h pour une livraison le lendemain, partout au Liban sauf le
  dimanche. Une commande payée en ligne arrive seule dans le tableau de bord
  (section 12).
- **Apparence** : les couleurs (bleu marine et vert) et la police (Poppins) de
  la boutique en ligne. *As seen on Shark Tank* ouvre l'épisode de Shark Tank
  Liban sur YouTube (badge et bandeau de l'accueil, Pourquoi nous).
- Bouton **Ask me** sur chaque page : explique la page et répond aux questions
  courantes ; le reste est renvoyé vers WhatsApp.
- Un lien discret *Tableau de bord* en pied de page ; il est inutilisable sans
  identifiant du personnel.
- **Payer une facture** (`pay.html`, accessible seulement depuis un lien de
  paiement, non indexée) : affiche la facture et un bouton *Payer par carte*
  (section 13).

## 3. Espace famille

- Un parent se connecte (code par téléphone en production) et ne voit **que
  sa propre famille**. Une fiche par enfant : âge, date de naissance,
  allergies, remarques alimentaires, médecin, photo ; thème rose pour une
  fille, bleu pour un garçon.
- **Journal alimentaire** : chaque commande de l'enfant, par mois ; chaque
  produit montre ses ingrédients, la quantité par portion et le **lot de
  fabrication**, avec les alertes allergie.
- **Aliments goûtés** : construits automatiquement à partir des repas livrés,
  avec la date de la première fois.
- **Étapes de diversification** : un message *Bravo !* à 6, 7, 9, 12, 18, 24
  et 36 mois avec ce qu'il faut commencer et les produits adaptés (sans les
  allergènes de l'enfant).
- **Croissance** : poids et taille avec courbes selon l'âge ; album photo
  mensuel (photos compressées dans le navigateur, stockées en privé par
  famille).
- **Vaccins et visites** avec rappels ; **notes du médecin**.
- **Accès médecin** : un lien privé par enfant (copier, WhatsApp, email,
  révoquer). Le médecin consulte le dossier et ajoute notes et vaccins, qui
  deviennent des rappels pour la famille. Le lien est aléatoire, conservé
  uniquement sous forme d'empreinte, expire et peut être révoqué à tout moment
  ; le médecin n'a pas besoin de compte.

### 3 bis. Comptes famille et annuaire des médecins

- **Comptes** (`family.html` pour les parents, `doctor.html` pour les
  médecins) : email et mot de passe, avec un lien de réinitialisation par
  email, ou *Continuer avec Google* (connexion et création du compte en une
  étape ; un nouveau médecin remplit sa fiche). Les coordonnées vides d'un
  parent sont remplies automatiquement : le nom depuis Google, le mobile et la
  zone depuis sa propre fiche client de la boutique en ligne (selon son email
  confirmé) ; ce que le parent a saisi n'est jamais remplacé. Chacun travaille depuis n'importe quel appareil ; les données sont
  conservées sur le serveur (Supabase), pas dans le navigateur.
- **Les parents** ajoutent chaque enfant (nom, date de naissance, sexe,
  allergies, problèmes de santé, remarques) et ne voient que leurs enfants.
- **Les médecins** s'inscrivent avec leur spécialité, leur cabinet, leur
  zone, l'emplacement du cabinet (facultatif), téléphone, WhatsApp et numéro
  d'inscription à l'Ordre. Ils restent *en attente* jusqu'à la validation de
  Tiny Tummy dans le tableau de bord (*Médecins*) ; seuls les médecins
  validés apparaissent dans l'annuaire.
- **Trouver un médecin** : par nom, cabinet ou spécialité, par zone, ou
  *Près de moi* (la position du téléphone), trié par distance à partir de
  l'emplacement du cabinet ou, à défaut, du centre de la zone du médecin.
- **Contacter un médecin** : sur chaque fiche, *WhatsApp* (message),
  *Appel WhatsApp* (ouvre la conversation, où le parent touche l'icône
  d'appel) et *Appeler* (téléphone). Les médecins joignent le parent de la
  même façon depuis le dossier de l'enfant.
- **Partage** : le parent partage un enfant avec un médecin validé et peut
  arrêter à tout moment. Le médecin voit alors l'enfant dans *Mes patients*,
  consulte le dossier et ajoute notes, croissance et vaccins et met à jour
  les allergies ; le parent voit tout sur la fiche de l'enfant. Chaque
  changement d'allergie est conservé avec son auteur et sa date.
- **Protection** : ces règles sont appliquées dans la base de données
  (sécurité au niveau des lignes) : un parent ne voit jamais une autre
  famille, un médecin ne voit que les enfants partagés avec lui et seulement
  tant qu'il est validé, et ne peut pas changer le nom ni la date de
  naissance d'un enfant. Base : `supabase/schema7_care.sql` et
  `supabase/schema9_care_clinical.sql`.

### 3 ter. Le dossier de l'enfant (Espace famille et espace médecin)

Les deux pages reprennent l'aspect de la démo de l'Espace famille : barre bleu
marine, une carte de présentation par enfant (rose pour une fille, bleu pour
un garçon), onglets en pastilles et cartes de chiffres.

- **Espace famille** : choix de l'enfant en haut ; carte avec l'âge (en mois
  et jours, et l'âge corrigé pour un prématuré), les données de naissance, les
  allergies actives, *Partager avec le médecin* et *Commander sur WhatsApp*
  (avec les allergies de l'enfant). Bandeaux pour la prochaine visite
  (*Ajouter au calendrier*) et les vaccins dus ou en retard. Onglets :
  *Vue d'ensemble* (dernier poids et dernière taille avec percentile,
  prochaine visite, vaccins dus, étape alimentaire, courbe de poids, dernières
  notes du médecin), *Croissance*, *Santé* (allergies, intolérances,
  pathologies, traitements, vaccins), *Visites et notes*, *Étapes du
  développement*, *Médecins* (contact, arrêt du partage), *Profil*.
- **Espace médecin — tableau de bord** : visites du jour et des 7 prochains
  jours (avec *Commencer*, *Dossier* et un rappel WhatsApp au parent),
  patients avec vaccins en retard, et la liste des patients (recherche par
  enfant, parent, téléphone ou allergie ; filtres par tranche d'âge,
  allergies, vaccins en retard, sans visite prévue ; tri par nom, âge,
  dernière et prochaine visite).
- **Espace médecin — dossier** : carte avec alerte d'allergie sévère, boutons
  de contact du parent, *Planifier une visite*, *Enregistrer une visite*,
  *Imprimer le résumé* ; onglets *Résumé*, *Croissance*, *Allergies et
  pathologies*, *Visites*, *Vaccins*, *Étapes*, *Notes*, *Profil* (données de
  naissance : semaines de grossesse, poids, taille, groupe sanguin).
- **Croissance** : normes de croissance de l'OMS de 0 à 5 ans (poids, taille,
  périmètre crânien et IMC pour l'âge, selon le sexe), courbes de percentiles
  P3, P15, P50, P85, P97, points de l'enfant avec percentile et z-score au
  survol, tableau de toutes les mesures avec percentiles, vitesse (g/jour,
  cm/mois, variation du z) et signalement au-delà de ±2 et ±3 z. En dessous de
  37 semaines à la naissance, l'âge est corrigé jusqu'à 24 mois. Données de
  référence : `js/who-lms.js`.
- **Listes de choix** : allergènes, intolérances, pathologies, traitements,
  réactions, types de visite et diagnostics viennent de listes déroulantes ;
  *Autre* permet de saisir un nouvel élément, que le médecin peut garder dans
  sa propre liste (*Mes listes*), affichée en premier la fois suivante.
  Chaque entrée a une sévérité, une réaction, des détails ou une posologie,
  une date de début, et peut être marquée résolue.
- **Espace de consultation** (*Enregistrer une visite*) : plein écran,
  sections numérotées, allergies, traitements, dernière croissance et dernière
  visite de l'enfant à côté ; types de visite, plaintes et diagnostics à choix
  multiples (pastilles, plus *Autre*, gardé dans la liste du médecin) ; phrases
  en un clic pour l'examen et la conduite à tenir ; *Dicter* sur chaque zone de
  texte (voix vers texte en anglais, français ou arabe, dans Chrome, Edge ou
  Safari) ; notes vocales enregistrées, conservées en privé (seuls les
  médecins de l'enfant peuvent les écouter) et transcrites dans la section
  choisie ; percentiles OMS et alerte fièvre en direct pendant la saisie des
  constantes ; prochaine visite en un clic. Allergies, pathologies et
  traitements peuvent être ajoutés à plusieurs à la fois.
- **Visites** : le médecin planifie une visite (date, heure, durée, type,
  motif) et l'enregistre (constantes : poids, taille, périmètre crânien,
  température, fréquences cardiaque et respiratoire, saturation ; plainte,
  examen, diagnostic, conduite à tenir) ; les mesures vont dans la courbe de
  croissance. La famille voit la visite et la conduite à tenir, et télécharge
  un fichier calendrier avec rappel.
- **Vaccins** : dates prévues et faites avec statut (fait, bientôt dû, en
  retard, prévu) ; un calendrier suggéré que le médecin coche et date à partir
  de la date de naissance (adapté à son protocole ; rien n'est ajouté sans son
  choix).
- **Étapes du développement** : environ 35 étapes de 2 mois à 5 ans
  (check-lists CDC 2022), cochées par le parent ou le médecin avec la date ;
  celles non cochées deux mois après l'âge habituel sont signalées.
- **Allergies et cuisine** : les allergies et intolérances actives forment la
  liste d'allergies de l'enfant utilisée pour chaque repas (règle serveur) ;
  chaque changement est conservé avec son auteur et sa date.
- **Photos** : un album privé par enfant (onglet *Photos*) et une photo de
  profil (toucher la photo de l'enfant dans la carte, ou *Utiliser comme photo
  de profil*). Les photos sont réduites dans le navigateur avant l'envoi,
  datées et légendées ; le parent et les médecins de l'enfant les voient (utile
  pour montrer une éruption ou une réaction), stockées dans le compartiment
  privé `care-photos`.
- **Résumé imprimable** : une page (données, allergies, pathologies,
  traitements, croissance avec percentiles, vaccins, visites, notes) à
  imprimer ou enregistrer en PDF.

## 4. Tableau de bord des opérations — modules

Le menu est regroupé par métier :

| Groupe | Module | Rôle |
|---|---|---|
| — | Vue d'ensemble | La journée sur toute l'activité, conseils, dossiers en attente pour moi |
| Ventes | Commandes | Circuit des commandes : étapes, vue Tableau et vue Liste (recherche, période, livreur, tri ; client, enfant et STOP allergie, articles, étape, avancement cuisine, lot, livreur et heure d'arrivée, valeur, coût, marge ; totaux ; CSV ; lien vers le stock utilisé par la commande) |
| Ventes | Boutique Shopify | La boutique en ligne, synchronisée depuis Shopify toutes les 30 minutes : Commandes (numéro et date, client et téléphone, articles, adresse de livraison, paiement, expédition, total ; filtres : période, *à expédier*, paiement, ville, annulées), Clients (téléphone, e-mail, ville, client depuis, commandes, montant dépensé ; filtres : nombre de commandes, ville, contact, inscription) et Produits (type, variantes, statut, prix, stock ; filtres : statut, type, niveau de stock) ; tuiles : commandes des 7 derniers jours, chiffre d'affaires des 30 derniers jours, commandes à expédier, clients, produits actifs en rupture ; *Synchroniser* ; chaque numéro ouvre la fiche dans Shopify |
| Ventes | Programmes par âge | Programmes selon l'âge de l'enfant |
| Production | Cuisine | Vue Tableau (comme le tableau des Commandes, un rail de bons : une colonne par poste dans l'ordre du process — Préparation, Cuisson, Assemblage, Portionnement, Refroidissement, Emballage, CQ — avec les minutes en attente ; chaque commande est un bon dans la colonne de son étape en cours, numéroté par ordre d'arrivée pour être passé un par un ; le bon montre la tâche en cours avec sa personne, son minuteur, Démarrer / Terminé / Reporter, puis les étapes à venir avec personne et minutes, l'avancement et le bouton d'étape suivante), vue Bons (le rail du restaurant : les mêmes bons côte à côte de gauche à droite par ordre d'arrivée, un par commande, chacun sous son poste en cours ; glisser un bon sur un autre, ou les flèches, change l'ordre de passage — gardé pour tous, renuméroté sur Tableau et Bons, tracé sur la commande et dans le Journal d'activité), vue Détail (un panneau complet par commande : chronologie, horloges, relevés CCP) et vue Liste (une ligne par étape de chaque commande en production : commande et articles, STOP allergie, étape et CCP, poste, personne, minutes prévues, statut et minuteur ; filtres à faire / en cours / en retard / faites, personne ou *mes étapes*, poste ; Démarrer, Terminé et Annuler sur la ligne ; totaux : étapes, en cours, en retard, minutes restantes) |
| Production | Recettes · BOM | Ingrédients, étapes, coût complet |
| Production | Stock · Lots | Stock par lots, FEFO, péremption, réapprovisionnement |
| Production | Réquisitions | Demandes d'achat |
| Livraison | Expédition · Livreurs | Vue Tableau (cartes prêtes / en route, carte en direct, livreurs) et vue Liste (chaque livraison : statut, livreur, adresse et distance, heures prête / départ / arrivée prévue / livrée, minutes de route, à l'heure ou en retard ; filtres statut, période, livreur ; expédier, position, retard et livrée depuis la ligne ; totaux : km, temps moyen, % à l'heure ; CSV) |
| Finances | Analytique | Ventes, LTV & CAC, coûts & compte de résultat mensuel, TVA, factures fiscales et demandes de facture des clients, rapport complet (section 13) |
| Finances | Fournisseurs · Dettes | Facture fournisseur = entrée en stock (scannée ou saisie), dettes ; une fiche par fournisseur (relevé, paiements, factures, articles, coordonnées) |
| Qualité | ISO 22000 | Liste de contrôle clause par clause avec responsable et preuve |
| Qualité | Réclamations | Registre des avis et réclamations |
| Équipe | Messagerie, Notifications, Journal d'activité, Équipe · Accès | |
| Équipe | Médecins | Médecins inscrits pour l'annuaire de l'Espace famille : numéro d'inscription, cabinet, zone, contact, patients ; Valider, Refuser, Suspendre avec une note au médecin (code d'accès du personnel) |
| Système | Cahier des charges | Ce document : version en vigueur, FR/EN, toutes les versions antérieures |
| Système | Paramètres | Connexion à la base, lieu de conservation des données |

**Ask me (personnel).** Sur chaque page du tableau de bord, le bouton
**Ask me** répond aux questions sur l'activité en cours et mène l'employé
directement à la réponse, dans les modules autorisés par son rôle :

- *Mes commandes / mes tâches* : les étapes de cuisine, livraisons et
  dossiers attribués à la personne connectée ;
- *Livrées aujourd'hui*, *à préparer* (avec le total par article), *prêtes à
  expédier*, *en route*, *en retard*, *nouvelles commandes*, *commandes du
  jour* ;
- le **nom d'un client** : ses commandes, ses dossiers et son téléphone ; un
  **produit** : les commandes ouvertes qui le contiennent et sa recette ; un
  **ingrédient** : stock et lots (prochain à sortir en premier) ;
- un **numéro de commande ou de dossier** (TT-2026-041, 041, CF-2026-002)
  l'ouvre ;
- **Shopify** (*shopify*, *commandes en ligne*, un numéro de commande
  Shopify comme #1042) : commandes du jour, à expédier, clients par montant
  dépensé, produits en rupture, ou cette commande avec ses articles, son
  adresse et son paiement.

Chaque commande, client, recette ou ingrédient de la réponse est un lien.

## 4 bis. Travailler dans le tableau de bord

- **Sur téléphone ou petite tablette** (jusqu'à 900 px de large), le tableau
  de bord devient une application : une barre en haut avec le nom de la page,
  le bouton du menu et une petite pastille *démo · qui* (la toucher affiche
  l'avis de démonstration) ; le menu complet (recherche, favoris, groupes)
  s'ouvre en tiroir et se ferme dès qu'une page est choisie ; une barre en bas
  porte les pages favorites de la personne (jusqu'à 4) et *Menu*. Les
  descriptions de page sont masquées (Ask me explique chaque page), les
  étapes défilent de côté, les indicateurs sont deux par ligne, les fenêtres
  s'ouvrent en plein écran avec *Fermer* toujours en haut, et Ask me se place
  au-dessus de la barre du bas.
- **Menu.** Regroupé par métier — Ventes ; Cuisine & stock ; Livraison ;
  Argent ; Qualité ; Équipe ; Système — avec la Vue d'ensemble en tête. Les
  groupes se replient ; le groupe de la page en cours reste ouvert, les autres
  gardent l'état laissé par chaque personne. Chacun marque ses **favoris**
  d'une étoile, affichés en haut (par défaut ceux de son rôle). **Trouver une
  page** (Ctrl K, Entrée ouvre le premier résultat) cherche dans les noms des
  pages et leurs mots usuels (ex. *livraison*, *stock*). Seules les pages
  auxquelles la personne a accès sont listées.
- **Des listes partout.** Chaque page qui affiche des enregistrements propose
  une vue **Liste** à côté de ses cartes ou de son tableau (Commandes,
  Cuisine, Livraison, Stock, Recettes, Programmes par âge, ISO 22000,
  Équipe), et les pages qui sont des listes par nature (Réquisitions,
  Fournisseurs, Notifications, Journal d'activité, Réclamations) ont les mêmes
  outils : recherche, filtres, colonnes triées d'un clic sur leur titre,
  nombre de lignes affichées, totaux quand ils ont un sens et export **CSV**
  de exactement ce qui est à l'écran.
- **Filtres du stock** : catégorie, emplacement, niveau de stock (OK, sous le
  minimum, au-dessus du maximum, lot qui périme sous 7 jours, rupture) et
  réapprovisionnement automatique oui/non, sur les vues Cartes, Liste et Lots.
- **Vues enregistrées.** Sur chaque page avec filtres, *Enregistrer la vue*
  garde les filtres, la recherche et la disposition sous un nom ; la liste
  des vues en réapplique une en un clic ; l'étoile en fait la **vue par
  défaut** de la page, appliquée à son ouverture ; une vue peut être
  supprimée. Les vues appartiennent à chaque personne.
- **Page d'accueil.** *Définir comme page d'accueil*, en haut de chaque page,
  en fait la page sur laquelle s'ouvre le tableau de bord pour cette personne
  (un lien qui désigne une page ouvre toujours cette page). Un nouveau clic
  revient à la Vue d'ensemble.

## 5. De la commande à la porte

1. **Commande** (site / WhatsApp) → confirmée par l'équipe. La commande
   indique pour quel enfant elle est. Si elle contient un allergène de cet
   enfant, une alerte rouge **STOP** s'affiche sur la commande et sur la fiche
   cuisine.
2. **Cuisine** : dès la confirmation, les étapes sont **attribuées
   automatiquement** aux personnes qui tiennent le bon poste (rôle cuisine
   d'abord, les moins chargées et les plus spécialisées d'abord). Un
   responsable peut modifier ou rééquilibrer.
   Les commandes confirmées attendent dans **Cuisine → En attente d'envoi en
   cuisine** jusqu'au clic sur **Envoyer en cuisine**, là ou sur la commande.
   **Contrôle du stock.** À la prise de commande et à la confirmation, les
   quantités de la recette sont comparées au stock (lots non périmés, moins ce
   que demandent les commandes confirmées avant). S'il manque quelque chose,
   une réquisition d'achat s'ouvre automatiquement pour la quantité manquante
   (marquée *pour* la commande), la commande affiche *En attente de stock*
   avec ce qui manque, et **l'envoi en cuisine est bloqué** ; seul un super
   administrateur peut l'envoyer quand même (tracé). Un clic sur Envoyer en
   cuisine alors que le stock manque ouvre la page **Réquisitions** sur cette
   commande : un bandeau avec ce qui manque, ses réquisitions en tête et
   surlignées, prêtes à approuver et à réceptionner (une personne sans accès
   aux Réquisitions reçoit seulement le message). À la réception du stock,
   la commande est libérée d'elle-même et la cuisine est prévenue.
3. L'entrée en cuisine **sort le stock en FEFO** (premier périmé, premier
   sorti) selon les lignes d'ingrédients de la recette, lot par lot, avec
   trace.
4. **Points de contrôle qualité** (voir §7), portionnement, CQ final ; une
   **étiquette de lot** (ex. B-2026-040-0828) est imprimée sur la commande.
5. **Expédition** : le livreur de service le moins occupé est proposé ; un
   geste envoie la commande. Le client est prévenu avec une heure d'arrivée
   calculée sur la distance routière.
6. **En route** : carte en direct, avis *bientôt chez vous* ; un retard
   signalé par le livreur ou détecté automatiquement envoie au client une
   nouvelle heure d'arrivée.
7. **Livrée** : confirmation horodatée. Chaque étape est horodatée.
   **Contrôle à la livraison** : *Livrée* ouvre un contrôle avec boutons OK /
   Not OK — bon client et bonne adresse, emballages intacts et scellés,
   étiquettes de lot sur chaque emballage, glacière encore froide, conseils
   de conservation donnés — plus la température à la porte (limite ≤ 8 °C)
   et le nom de la personne qui a reçu la commande. La signature reste
   verrouillée tant que tout n'est pas rempli ; la commande est alors livrée.
   Un Not OK ou une température au-dessus de la limite est enregistré comme
   *Contrôle de livraison non conforme* avec les motifs, et le responsable
   est alerté.
   **Preuve de livraison** : une photo de la commande à la porte (appareil
   photo du téléphone, compressée sur l'appareil) et la **signature du
   client** à l'écran, sous la déclaration *« En signant, je déclare avoir reçu
   la commande TT-… — articles — complète, scellée et en bon état, à la bonne
   température »*, sont toutes deux exigées. Si le client est absent, *Client
   absent* remplace la signature (photo toujours exigée). Photo, signature et
   déclaration sont conservées avec la commande (*Preuve de livraison* dans la
   fenêtre de la commande et la liste Livraison).
   **Export** : *Export proofs of delivery* (Expédition · Livreurs) télécharge
   un fichier HTML avec, pour chaque commande livrée, les contrôles, la
   température, la personne qui a reçu, le résultat CQ, la photo, la
   déclaration et la signature — il s'ouvre dans tout navigateur, s'imprime
   ou s'enregistre en PDF et peut être classé n'importe où ; *Download this
   proof* fait de même pour une commande. Tant que la base n'est pas
   connectée, les preuves restent sur l'appareil qui les a prises : il faut
   donc les exporter régulièrement.

## 6. Recettes, stock et achats

- **Recette (BOM)** : lignes d'ingrédients (quantité par portion dans l'unité
  de la cuisine, convertie dans l'unité de stock), étapes (minutes prévues,
  poste, taux horaire) et **coût complet** (matières + main-d'œuvre) par
  portion et par lot, avec marge et % coût matière signalé au-dessus de
  l'objectif.
- **Le stock est un ensemble de lots** : chaque lot a sa quantité, sa date de
  péremption, son emplacement et son coût d'achat. Le prélèvement prend
  toujours le lot qui périme le premier.
- **Facture fournisseur = réception** : chaque ligne de facture (article,
  quantité, coût, lot, péremption, emplacement de rangement) devient un lot.
  Les dettes vieillissent de façon visible jusqu'à leur paiement.
- **Scanner la facture** (Stock, Fournisseurs, Recevoir du stock — *Scan
  supplier invoice*) : une photo ou le PDF du fournisseur est lu sur
  l'appareil (texte du PDF, sinon reconnaissance de texte, anglais et
  français). Le formulaire de facture s'ouvre rempli : fournisseur (par nom
  ou téléphone), numéro, date de facture, échéance (ou date + délai du
  fournisseur), et une ligne par article avec quantité, coût unitaire, lot
  et péremption ; les unités sont converties dans celle de l'article (g →
  kg, douzaine → pièces) et une virgule perdue est corrigée à partir du
  total de la ligne. La personne vérifie — le texte lu est affiché sous
  chaque ligne, le total des lignes est comparé au total de la facture, un
  numéro de facture déjà saisi est signalé — puis valide. Le scan reste sur
  la facture ; l'article choisi pour un libellé imprimé est retenu pour ce
  fournisseur.
- **Saisir beaucoup de lignes** : le formulaire de facture est un tableau —
  un numéro de facture, autant de lignes que nécessaire (*+ 10 lines*), ou
  *Paste many lines* depuis Excel (article, qté, unité, coût unitaire, lot,
  péremption, emplacement) ou une liste tapée.
- **Pas d'articles en double** : l'article d'une ligne se choisit dans une
  liste déroulante des articles en stock, ou *Nouvel article*. Un nom proche
  d'un article existant (orthographe, pluriel, nom français : *Carot*,
  *Courgettes*) est reçu sur l'article existant ; un article vraiment
  nouveau n'est créé qu'après confirmation, une seule fois même s'il est
  écrit de deux façons dans la même facture. *New item* dans le Stock
  prévient de la même façon.
- **Emplacement de rangement** : rempli automatiquement pour chaque lot — là
  où l'article a été rangé la dernière fois, sinon selon sa catégorie
  (légumes et fruits Fridge A, produits laitiers Fridge B, épicerie sèche
  Dry store) — et modifiable sur la ligne. Péremption vide : la durée de
  conservation habituelle de l'article.
- **Fiche fournisseur** (clic sur un fournisseur) : solde dû, en retard,
  facturé sur 12 mois, payé, délai moyen de paiement, dernière livraison,
  ancienneté du solde (non échu, 1–30, 31–60, 61–90, plus de 90 jours).
  Onglets : *Relevé* (solde d'ouverture, factures, paiements, solde
  progressif, période avec solde reporté, CSV, relevé imprimable / PDF),
  *Factures* (payé, reste à payer, partiellement payée, en retard, scan),
  *Paiements* (date, montant, mode — virement, espèces, chèque, OMT /
  Whish… — référence, factures réglées ; annulables), *Articles fournis*
  (quantité, dépense, dernier prix et évolution), *Coordonnées* (contact,
  adresse, n° TVA / MOF, banque, délai, solde d'ouverture, agrément ISO et
  date du certificat, notes). Un paiement règle d'abord les factures les
  plus anciennes ou celle choisie ; *Mark paid* et *Unpay* dans la liste
  des factures gardent le relevé équilibré.
- **Journal des mouvements** : chaque mouvement est une ligne — *Reçu*
  (réception ou facture fournisseur), *Utilisé* (sorti pour une commande en
  FEFO, avec le numéro de commande et la personne qui l'a envoyée en
  cuisine), *Inventaire +/−* (comptage physique) et *Mis au rebut* (avec son
  motif) — avec date et heure, lot, quantité, coût unitaire, valeur,
  commande ou référence, auteur et note. Le stock peut être reconstitué à
  partir de lui. Filtres : article, mouvement, commande, personne, dates
  (aujourd'hui, 7 / 30 jours) ; totaux par type ; export CSV.
- Vues du stock : **Cartes**, **Liste** (une ligne par article : stock face
  au min/max, utilisé sur 7 jours, prochain lot à sortir, valeur, statut,
  réapprovisionnement automatique, et une case **Comptage** : la quantité
  saisie est comparée au système et l'écart est inscrit au journal, pris sur
  le lot qui périme en premier ou ajouté au plus récent), **Lots (FEFO)**,
  **Journal** et **Rapport** (le journal additionné par article, commande,
  personne, jour ou mois : reçu, utilisé, inventaire ±, mis au rebut, coût
  d'utilisation ; chaque ligne ouvre ses mouvements).
- **À traiter** : lots proches de la péremption ou périmés (mise au rebut,
  motif obligatoire) et articles sous le minimum. Les articles en
  *réapprovisionnement automatique* reçoivent une réquisition automatiquement,
  calculée pour remonter au maximum.

## 7. Sécurité des aliments — ISO 22000 / HACCP

| Point | Contrôle | Limite | En cas d'échec |
|---|---|---|---|
| Cuisson (CCP) | Température à cœur | ≥ 85 °C | L'étape ne se ferme pas ; échec tracé, responsable alerté |
| Refroidissement rapide (CCP) | Température en moins de 90 min | ≤ 5 °C | L'étape reste ouverte ; écart enregistré |
| Portionnement | Portions et poids moyen vs objectif | ± 5 % | Enregistré ; hors tolérance, le responsable est alerté |
| CQ final | Formulaire CQ : étiquette vs commande, étiquette de lot sur chaque emballage, scellés, aspect/odeur/texture, allergies de l'enfant, emballage et glacière ; pesée d'échantillon ; température du produit | Tous les points OK · poids ± 5 % de la portion de la recette · ≤ 5 °C | La commande reste au CQ, motifs dans l'historique, responsable alerté ; rien ne part sans un CQ CONFORME signé |

- **Les minuteurs démarrent seuls.** Quand une commande est envoyée en
  cuisine, sa première étape démarre ; quand une étape est terminée, la
  suivante démarre, chacune avec ses minutes prévues et un compte à rebours
  en direct. Quand toutes les étapes sont faites, la commande passe seule au
  CQ ; la validation CQ reste une signature.
- **Alarme.** Une étape qui dépasse son temps passe au rouge, l'alarme sonne et
  un bandeau *Over time* indique la commande, l'étape et la personne, avec
  **Snooze 5 min** (reporter 5 minutes), **Done** et **Open**. L'alarme
  revient toutes les 30 secondes jusqu'à ce que l'étape soit terminée ou
  reportée ; un report la coupe 5 minutes, puis elle sonne de nouveau si
  l'étape est toujours ouverte. Alarmes et reports vont à l'historique de la
  commande et au Journal d'activité.
- **Formulaire CQ et étiquettes.** *Done* sur l'étape CQ, ou *QC check* sur la
  commande, ouvre le formulaire CQ (seulement quand toutes les autres étapes
  sont faites). Il montre le lot, si les étiquettes ont été imprimées et les
  allergies de l'enfant (un STOP si la commande en contient une). Chaque point est
  validé en appuyant sur son bouton **OK** (ou **Not OK**). Les contrôles de la
  commande viennent d'abord ; puis **chaque produit** de la commande a son
  bloc : pesée comparée aux grammes et à la tolérance de sa recette,
  température comparée à la limite de sa recette (affichées en vert ou rouge
  à la saisie) et les contrôles propres à la recette. **Sign QC** reste
  verrouillé tant qu'un point n'est pas validé ou qu'une mesure manque ; le
  contrôleur signe alors : CONFORME clôt l'étape CQ et rend la commande prête à
  expédier ; NON CONFORME la garde au CQ avec les motifs. Chaque contrôle est
  conservé avec ses réponses, valeurs, personne et heure.
- **CQ par recette.** Chaque fiche recette (Recettes · BOM) a *QC for this
  recipe* : poids de la portion (g), tolérance de poids ± % (5 par défaut),
  température maximale avant expédition (5 °C par défaut), durée de
  conservation en jours (date limite sur l'étiquette) et contrôles
  supplémentaires, un par ligne (par défaut selon la catégorie, ex.
  *Décoration intacte* pour les gâteaux).
- **Lot et étiquettes.** Le numéro de lot (B-AAAA-NNN-MMJJ) est créé à l'étape
  Conditionnement, ou au CQ s'il manque ; *Print labels* (étape
  Conditionnement, fenêtre de la commande, formulaire CQ) imprime une
  étiquette par portion (62 × 40 mm) : produit, âge, poids net, ingrédients,
  allergènes trouvés dans la recette, dates de fabrication et limite, lot,
  commande et enfant, conservation. L'impression est tracée.
- **Le travail de qui.** En haut de la Cuisine (Tableau et Liste), chaque
  cuisinier choisit **My steps** (mes étapes), ou une personne, ou les étapes
  sans personne : seules les commandes où cette personne a des étapes
  ouvertes s'affichent, ses étapes encadrées.
- **Commande en retard.** Quand une commande en cuisine dépasse son heure
  prévue (début + minutes prévues), sa carte passe au rouge avec *OVERDUE
  +x min* et l'alarme sonne toutes les 30 secondes, la commande apparaissant
  dans le bandeau *Over time*, jusqu'à ce qu'elle quitte la cuisine ou que
  l'alarme soit reportée de 5 minutes.
- Le module **ISO 22000** contient la liste de contrôle clause par clause (du
  contexte à l'amélioration, PRP, chaîne HACCP) avec statut, responsable et
  preuve, et une barre de préparation revue chaque mois. Un exercice de
  traçabilité (commande livrée → chaque lot d'ingrédient) a lieu deux fois
  par an.
- **Traçabilité dans les deux sens** : toute réclamation retrouve ses
  ingrédients ; tout lot fournisseur retrouve ses clients.

## 8. Réclamations et avis des clients

- Chaque message devient un dossier numéroté (CF-AAAA-NNN) avec catégorie,
  priorité jusqu'à *critique*, responsable, date de suivi et statut :
  nouveau → en cours → escaladé → résolu.
- Les dossiers ouverts accueillent leur responsable à l'ouverture du tableau
  de bord. Un dossier peut être transmis à une personne ou à un rôle avec une
  note ; la transmission est tracée.
- Une réclamation qualité est reliée à la commande et à son lot.

## 9. Personnes, rôles et accès

- L'accès suit une clé par fonction, résolue personne → rôle → super
  administrateur, et est appliqué en base (sécurité au niveau des lignes),
  pas seulement à l'écran.
- **Postes de cuisine** : préparation, cuisson, assemblage, portionnement,
  refroidissement, conditionnement, CQ. Une personne ne peut lancer que les
  étapes des postes qu'elle détient. Les postes se règlent **par rôle**
  (Équipe & accès → *Rôles* : chaque carte de rôle a ses boutons de postes,
  un nouveau rôle les choisit à sa création — par ex. un rôle Chef avec tous
  les postes, un Commis préparation avec la seule préparation, un autre avec
  préparation et conditionnement) ; une personne reçoit les postes de son
  rôle plus ceux ajoutés sur sa propre carte. Le super administrateur a
  toujours tous les postes ; le gérant les a tous sauf changement. Les
  étapes ne sont proposées et attribuées qu'aux personnes qui détiennent le
  poste. En base : table `tt_role_stations`, `tt_staff.stations` et
  `tt_has_station()` (`supabase/schema5_kitchen_stations.sql`).
- **Pages par poste** : sous *Cuisine* dans le menu, chaque personne voit
  une entrée par poste qu'elle détient (Préparation, Cuisson…). Elle ouvre
  la Cuisine sur ce poste : les commandes dont l'étape en cours y est, puis
  celles qui y arrivent, dans l'ordre de passage — en Tableau (deux
  colonnes : maintenant / à venir), Bons, Liste et Détail. *Cuisine* seule
  montre tous les postes.
- Un super administrateur peut travailler *en tant que* autre utilisateur ;
  les deux identités sont tracées.
- **Boutique Shopify** : permission *Boutique Shopify (commandes en ligne,
  clients, produits)* — responsable par défaut — plus le **code d'accès du
  personnel**, saisi une fois par navigateur et remis par un super
  administrateur (il peut être changé sur le serveur à tout moment, ce qui
  bloque chaque navigateur jusqu'à la saisie du nouveau code).
- **Rôles** : les rôles d'origine plus les rôles créés dans Équipe & accès
  (onglet *Roles* : nom, description, couleur, permissions copiées d'un
  rôle existant) ; un rôle qui a des personnes ne peut pas être supprimé.
- **Accès aux pages** : l'onglet *Page access* liste chaque page du tableau
  de bord, automatiquement (une nouvelle page apparaît le jour où elle est
  ajoutée) ; par rôle, chaque page est *Par défaut* (suit la permission de
  la page), *Autorisée* ou *Bloquée*. **Access** sur une personne règle son
  rôle et, pour elle seule, chaque permission et chaque page (Par défaut /
  Autorisée / Bloquée). Règle : personne, puis rôle, puis défaut ; super
  administrateur toujours. Le menu ne montre à chacun que les pages qu'il
  peut ouvrir.
- **Noms et données de santé des enfants (RGPD)** : visibles seulement par
  une personne qui a la permission *Noms et données de santé des enfants*
  (par rôle, ou accordée à la personne) **et** qui a signé l'engagement de
  confidentialité (version GDPR-CONF-1.0 : besoin d'en connaître, ni copie
  ni partage, sécurité, signalement de toute violation sous 24 h, devoir
  après le départ, contrôle, sanctions ; RGPD art. 5, 9, 28(3)(b), 29,
  32(4) et loi libanaise 81/2018). Signature : lire, cocher deux
  déclarations, taper le nom complet, signer à la main. Les engagements
  signés sont conservés, imprimables et révocables (avec motif). Les autres
  voient un code (*Child #K7Q2*) sur les commandes, la cuisine, le CQ, les
  étiquettes, le conseiller, l'historique des notifications et le journal
  d'activité ; **les allergies restent visibles par tous**, c'est un
  contrôle de sécurité des aliments. Registre de qui peut voir les noms en
  bas d'Équipe & accès. En base, le personnel lit les enfants par une vue
  qui renvoie le code sauf pour les personnes autorisées.

## 10. Traçabilité de chaque action

- Chaque objet (commande, dossier, facture, réquisition, lot) porte son
  propre historique : qui a fait quoi, et quand.
- Le **Journal d'activité** enregistre, par personne et avec date et heure :
  chaque action de la plateforme (mouvements de commande, signatures en
  cuisine, mouvements de stock, paiements, changements de droits…), **chaque
  clic** (bouton, lien, onglet, ligne, interrupteur — avec ce qui a été cliqué
  et sur quel enregistrement), **chaque champ modifié** (filtre, sélection,
  saisie — avec la valeur) et **chaque page ouverte**. Il garde les 5 000
  dernières entrées dans ce navigateur tant que la base n'est pas connectée.
  Filtres : personne, page, type (actions, clics et modifications, pages
  ouvertes), période ; recherche ; export CSV ; rien ne peut être modifié ni
  supprimé.

## 11. Notifications et alertes famille

- Le client est prévenu à chaque étape de la livraison (départ de la cuisine,
  bientôt chez vous, retard, livrée), avec suivi envoyé / reçu / ouvert dans
  le journal des notifications.
- Anniversaire : le responsable est alerté pour envoyer un cupcake sans
  allergène ; les messages d'anniversaire, d'étape et de vaccin partent vers
  la famille une seule fois chacun.

## 12. Boutique en ligne — connexion Shopify

- **Ce qui est relié** : la boutique Shopify (tinytummylb.com) au moyen
  d'une application privée, *Tiny Tummy Dashboard*, installée sur la
  boutique avec un accès en lecture seule aux produits, commandes, clients et
  stock. Rien n'est écrit dans Shopify : les commandes se modifient dans
  Shopify, et la modification apparaît à la synchronisation suivante.
- **Synchronisation** : toutes les 30 minutes, le serveur (fonction
  Supabase `tt-shopify`, planifiée dans la base) lit tous les produits,
  clients et commandes et les enregistre dans `tt_shopify_products`,
  `tt_shopify_customers` et `tt_shopify_orders` ; chaque passage est noté
  dans `tt_shopify_sync_log`. *Synchroniser* sur la page le lance
  aussitôt. Shopify donne à cette connexion les commandes des 60 derniers
  jours ; les commandes déjà synchronisées sont conservées au-delà.
- **Sécurité** : la clé Shopify n'est conservée que sur le serveur
  (`shopify_connection`), expire chaque heure et se renouvelle
  automatiquement ; Shopify n'accepte les appels que depuis le réseau du
  serveur (liste d'adresses IP autorisées de l'application). Chaque table
  Shopify est fermée au public et aux utilisateurs connectés ; le tableau de
  bord ne reçoit les données qu'avec le code d'accès du personnel, les
  garde en mémoire (jamais enregistrées dans le navigateur), et seulement
  pour les personnes ayant la permission *Boutique Shopify*.
- **Commandes en ligne dans le circuit** : Shopify prévient le serveur dès
  qu'une commande est créée, modifiée ou annulée (webhooks, signés et
  vérifiés). Toutes les 30 secondes, chaque tableau de bord ouvert reprend
  les changements : une nouvelle commande en ligne ouverte des 3 derniers
  jours devient une commande *en attente de confirmation* dans Ventes →
  Commandes (client, téléphone, adresse de livraison, articles rattachés aux
  recettes liées, numéro Shopify, paiement et total dans son historique),
  passe par le contrôle de stock habituel (demande d'achat si manque) et
  sonne : son, message, notification sur l'ordinateur (*Alerts* sur la page
  Boutique Shopify), journal des notifications et journal d'activité. Un
  article non relié à une recette est noté dans l'historique de la commande ;
  l'article d'un produit encore sans recette voit sa recette créée à
  l'arrivée, si bien qu'aucune commande n'est laissée de côté. Une annulation dans Shopify annule la commande tant qu'elle est en
  attente de confirmation ou confirmée, sinon elle est notée dans son
  historique. Chaque commande Shopify n'est transmise qu'une fois.
- **Liens avec les recettes** : chaque produit Shopify actif est relié
  automatiquement à une recette de Recettes · BOM — celle de même
  identifiant ou de même nom, sinon une recette créée à partir du produit
  (nom, catégorie, âge, prix) dont on ajoute ensuite ingrédients et étapes —
  à chaque chargement des données de la boutique ; *Link all products to
  recipes* sur *Boutique Shopify → Produits* le fait d'un coup. Un lien se
  change dans la colonne *Recipe (BOM)* ; un produit mis *non relié* à la main
  le reste.
- **Catalogue du site** : une liste publique, en lecture seule, des produits
  actifs de la boutique (nom, type, prix, photo, disponibilité — aucune donnée
  client ou commande) alimente le menu du site et ses boutons *Acheter en
  ligne*.
- **Reconnexion** : si Shopify le demande un jour (clé retirée, nouvel
  accès), une personne ayant accès à l'administration de la boutique ouvre
  une fois le lien d'approbation de l'application ; le serveur enregistre
  seul la nouvelle clé. Base : `supabase/schema6_shopify.sql` ; code
  serveur : `supabase/functions/tt-shopify` et
  `supabase/functions/shopify-oauth`.

## 13. Analytique — LTV, CAC, coûts, TVA et factures

Tableau de bord → Finances → **Analytique** (permission *Marges et
rapports* ; demande le code d'accès du personnel). Les chiffres viennent de
la boutique Shopify (commandes, clients, produits), des recettes de
Recettes · BOM et des montants saisis sur la page ; ils sont enregistrés sur
le serveur, donc chaque ordinateur voit les mêmes.

- **Vue d'ensemble** sur une période choisie (7, 30, 90 jours, ce mois, le
  mois dernier, toutes les commandes synchronisées) : ventes TTC et HT,
  commandes, panier moyen, part des commandes de nouveaux clients, marge
  brute, contribution ; ventes par jour, meilleures ventes, ventes par zone,
  par jour de la semaine et par heure (graphiques avec le chiffre au survol).
  Les commandes annulées et remboursées sont exclues.
- **LTV & CAC** : à partir de tous les clients Shopify depuis l'ouverture —
  valeur de première année (clients arrivés il y a 12 à 24 mois), valeur
  vie client à ce jour, médiane, commandes par client, taux de réachat, aussi
  en marge brute ; groupes de clients par trimestre de première commande,
  segments par nombre de commandes, nouveaux clients payants par mois. Les
  dépenses marketing sont saisies par mois et par canal ; CAC = dépenses ÷
  nouveaux clients payants du mois, avec LTV : CAC, délai de récupération en
  mois et le coût maximal d'un nouveau client pour rester à 3 : 1.
- **Coûts & P&L** : par produit, prix TTC et HT, coût unitaire issu de la
  recette liée (ingrédients et temps de cuisine) ou, sans coût de recette, un
  % de coût matière par défaut ; marge, unités vendues, marge brute (liste
  avec filtres et CSV). Compte de résultat mensuel : ventes, TVA, ventes HT,
  coût matière, emballage, livraison, frais de paiement, contribution,
  marketing, charges d'exploitation (saisies par mois), résultat net.
- **TVA** : par mois, ventes TTC et HT, TVA collectée (taux et « prix TTC »
  dans les Réglages, 11 % par défaut), TVA payée sur les achats (saisie par
  mois), TVA nette et factures émises. Un récapitulatif de travail pour le
  comptable, pas une déclaration.
- **Factures fiscales** : émises depuis une commande (lignes, livraison ou
  remise et coordonnées du client pré-remplies, modifiables) avec les
  coordonnées de la société des Réglages ; numérotées PRÉFIXE-ANNÉE-00001 par
  le serveur, jamais réutilisées ; une erreur est annulée (conservée,
  marquée VOID, avec le motif), pas supprimée. Impression ou PDF depuis le
  navigateur.
- **Coordonnées de facturation des clients** : la page publique
  `invoice.html` (liée en pied de chaque page) recueille le numéro de
  commande, la société, le numéro TVA / MOF, l'adresse et le contact ; les
  demandes apparaissent dans l'onglet Factures avec *Émettre* et *Refuser*.
  Le formulaire est contrôlé et plafonné côté serveur.
- **Paiements** : chaque facture émise indique *impayée*, *payée* (comment
  et quand) ou *remboursée*, avec un filtre Paiement et une tuile *Impayé*
  (montant à encaisser). **Lien de paiement** donne à la facture un lien
  permanent et impossible à deviner (`pay.html?i=…`) à copier ou à envoyer
  par WhatsApp ; le client voit la facture et appuie sur *Payer par carte*.
  Le serveur ouvre alors une session MontyPay Checkout (page de paiement
  hébergée : cartes du Liban ou de l'étranger, 3-D Secure) — les numéros de
  carte n'arrivent jamais chez Tiny Tummy, et l'argent va sur le compte
  commerçant relié à la banque de la société. MontyPay envoie une
  notification signée au serveur, qui vérifie la signature et le montant et
  marque la facture payée ; chaque tentative et chaque notification sont
  conservées. Par sécurité, le serveur demande aussi à MontyPay l'état des
  tentatives ouvertes (quand la page de paiement est rouverte, ou *Vérifier
  auprès de MontyPay* dans le tableau de bord). Une facture payée ne peut
  plus être payée une seconde fois ; un remboursement ou une annulation fait
  chez MontyPay est repris. **Payée** enregistre un paiement reçu autrement
  (espèces, virement, Whish, OMT, terminal de carte, chèque) avec montant,
  date et référence ; **Non payée** l'annule.
- **Rapport complet** : une page imprimable (Imprimer → PDF) avec synthèse,
  clients / LTV / CAC, compte de résultat mensuel, marges produits, TVA et
  factures ; exports CSV des chiffres mensuels, des commandes avec TVA et
  coût, et des nouveaux clients avec CAC.
- **Réglages** : coordonnées de la société imprimées sur les factures, taux
  de TVA, prix TTC, préfixe des factures, % de coût matière par défaut, coût
  d'emballage et de livraison par commande, % de frais de paiement ;
  paiement par carte : le bouton *Payer par carte* activé ou non, le type de
  signature (MD5 par défaut, SHA256 si MontyPay l'a activé), les autres
  moyens de paiement affichés sur la page de paiement, si les clés MontyPay
  sont en place, et l'adresse de notification à donner à MontyPay. La clé
  commerçant, le mot de passe et l'adresse Checkout de MontyPay sont des
  secrets du serveur, jamais dans la base ni dans le navigateur.
- Ask me répond à « LTV », « CAC », « margin », « VAT », « invoice »,
  « unpaid », « pay link ». Base : `supabase/schema8_finance.sql` et
  `supabase/schema10_payments.sql` (fermées au public) ; code serveur :
  `supabase/functions/tt-finance`.

## 13 bis. Finance — la comptabilité

Argent → **Finance** (permission `finance_manage`, donnée aux managers par
défaut ; code d'accès du personnel comme pour l'Analytique). Une seule
comptabilité en partie double dans la base ; chaque document et chaque
paiement passe son écriture tout seul. Onglets :

- **Vue d'ensemble** : cartes des comptes (banque, caisse, Whish / OMT,
  carte et en ligne, ce que doivent les clients, TVA à payer) qui ouvrent
  leur grand livre ; chiffre d'affaires, charges, résultat, créances,
  retards et DSO ; graphiques interactifs (chiffre d'affaires / charges /
  résultat par mois, ancienneté des créances, encaissements par moyen,
  TVA) avec infobulles, séries masquables et clic vers le détail ; bascule
  clair / sombre avec révélation circulaire.
- **Factures** : factures, avoirs et proformas dans une seule liste (filtres
  type, paiement, mois, origine). Une nouvelle facture a plusieurs lignes,
  chacune avec son taux de TVA, le numéro de TVA du client et une échéance ;
  elle peut être remplie depuis une commande en ligne ou une demande de
  facture d'un client. Une facture émise n'est jamais modifiée ni
  supprimée :
  - **Avoir** : annule tout ou partie d'une facture, avec un motif ; la
    vente et la TVA sont contre-passées. Une facture entièrement créditée
    affiche *Annulée (avoir)*.
  - **Corriger** : émet un avoir sur toute la facture et ouvre une nouvelle
    facture pré-remplie avec toutes ses données ; les paiements déjà reçus
    passent sur la nouvelle facture.
  - **Proforma** : un devis avec sa propre numérotation et une date de
    validité ; rien n'est comptabilisé avant *Convertir en facture*.
  - Les factures de montant 0 sont refusées (règle dans Réglages) ;
    l'annulation directe est désactivée par défaut (un avoir garde la TVA
    traçable).
- **Paiements** : encaissements et remboursements par moyen (espèces,
  virement, Whish, OMT, TPE, lien MontyPay, chèque), avec les frais du
  prestataire ; un paiement peut régler plusieurs factures ou une partie
  d'une seule (*Partiellement payée* et le solde). Les paiements par carte
  sur le lien s'enregistrent tout seuls. Un paiement peut être annulé avec
  un motif ; ses factures se rouvrent.
- **Commandes de la boutique comme factures** : chaque commande non annulée
  ni annulée compte comme une facture au numéro de la
  commande (#5793), datée du jour de la commande, avec le client, les
  lignes, la TVA et le total de la commande et une échéance selon le délai
  de paiement. Les commandes payées sont soldées (un paiement le même jour
  dans le relevé) ; celles en attente restent à encaisser jusqu'à ce que la
  boutique les marque payées ; les remboursées apparaissent remboursées.
  Elles figurent dans Factures (pastille *Commande*, filtre Source
  *Commandes de la boutique*), dans Clients, la fiche et le relevé du
  client, et dans les créances de l'Aperçu et de la Performance. Elles ne
  sont pas passées une à une : la clôture du mois enregistre les ventes de
  la boutique au journal. *Facture fiscale* sur une commande ouvre une
  facture numérotée TT remplie depuis la commande ; une fois émise, la
  commande n'apparaît plus que sous cette facture.
- **Numéro client** : chaque client reçoit un numéro dès sa première
  apparition (commande, facture ou paiement), les plus anciens d'abord :
  CU-000001, CU-000002… Il est conservé sur le serveur, ne change jamais et
  n'est jamais réutilisé. Il figure en première colonne de la liste Clients
  (recherche possible), sur la fiche client, le relevé imprimé et le bloc
  « Facturé à » des factures imprimées ; Ask me ouvre un client depuis
  son numéro. Préfixe, modèle et chiffres se règlent dans Réglages →
  Numérotation des documents (ligne *Client*, jamais remis à zéro).
- **Mise en page des documents** : factures, avoirs, proformas et relevés
  partagent une seule mise en page claire, à l'écran et à l'impression (A4,
  enregistrement en PDF) : le logo Tiny Tummy sur fond blanc avec le titre,
  le numéro et un badge d'état (Payée, Payée en partie, Impayée, En retard,
  Annulée, Nulle) ; un filet vert ; trois colonnes De / Facturé à (avec le
  numéro client) / Détails (numéro, dates, commande, référence) ; un tableau
  des lignes aux colonnes alignées ; la phrase de remerciement et la
  consigne de paiement à côté des totaux (Total sur une barre bleu marine,
  Solde dû mis en évidence) ; un pied de page avec les coordonnées. Un
  proforma indique qu'il est un devis, pas une facture fiscale.
- **Clients** : une ligne par client (regroupé par nom, commandes comprises) avec
  facturé, avoirs, encaissé, crédits non utilisés, en retard, créances et
  dernière activité (filtres : a un solde, en retard, crédit non utilisé,
  sans email). La fiche d'un client montre ses coordonnées et ses totaux,
  avec trois vues :
  - **Transactions** : ses factures, avoirs et proformas avec montant, solde
    dû et statut.
  - **Paiements du client** : date, numéro de paiement, référence, mode,
    factures réglées, montant et **montant non utilisé**. *Imputer* place la
    partie non utilisée d'un paiement (payé d'avance ou en trop) sur ses
    factures ouvertes ; pas de nouvelle écriture, l'argent est déjà
    comptabilisé.
  - **Relevé de compte** pour toute période (exercice en cours, depuis le
    début ou dates choisies) : solde d'ouverture, chaque facture, avoir,
    paiement et remboursement avec le solde progressif, et le solde de
    clôture (négatif = crédit en faveur du client) ; imprimé avec l'en-tête
    de la société ou envoyé par email.
  Nouvelle facture, proforma et paiement peuvent partir de la fiche client,
  pré-remplis avec ses coordonnées.
- **Recouvrement & emails** : ancienneté des créances (non échues, 1–30,
  31–60, 61–90, plus de 90 jours), l'étape suivante pour chaque facture
  (relance 1, 2, dernier avis selon les jours réglés), envoi groupé,
  WhatsApp, relevé de compte par client, modèles d'emails modifiables avec
  aperçu, et le journal de tous les emails envoyés. Les emails partent du
  serveur (Brevo) avec le lien de paiement et les lignes de la facture.
- **Comptabilité** : journal (les écritures manuelles doivent être
  équilibrées ; une écriture n'est jamais supprimée, seulement
  contre-passée), grand livre, balance, compte de résultat, bilan,
  déclaration de TVA par taux, plan comptable (plan libanais : 1 capitaux …
  7 produits) et **Clôture du mois** : ventes en ligne, frais de paiement de
  la boutique, coût des aliments, factures fournisseurs, marketing et frais
  généraux sont proposés depuis la boutique, les Fournisseurs et
  l'Analytique, passés une seule fois chacun, puis le mois est verrouillé
  (rien ne peut être passé avant la date de verrouillage). Les commandes en
  ligne ne sont comptées qu'une fois, dans l'écriture mensuelle.
- **Paie** : le personnel de Équipe & accès, brut, indemnités, heures,
  autres retenues, parts salariale et patronale de la CNSS calculées (chaque
  part en % du salaire, avec un plafond mensuel facultatif, ou en montant
  fixe par personne ; le montant d'une personne peut être saisi pour le
  mois), net à payer ; la comptabilisation passe salaires, CNSS patronale, CNSS à payer
  et le compte de paiement. Une ligne peut être contre-passée.
- **Performance** : coût du personnel %, coût des aliments %, prime cost,
  taux de recouvrement, DSO, taux d'avoirs (jauges), chiffre d'affaires par
  employé et par heure travaillée, commandes par personne en cuisine,
  commandes livrées, ratios de coûts par mois.
- **Réglages** : début de l'exercice (année civile par défaut ; un autre
  début donne des exercices comme 2026-27) et date de verrouillage ;
  numérotation par document (préfixe, modèle avec {PREFIX} {FY} {YYYY} {YY}
  {SEQ}, chiffres, remise à 1 à chaque exercice ou jamais, aperçu, *Fixer le
  suivant* seulement vers l'avant — un numéro n'est jamais réutilisé) ;
  règles (montant 0, annulation, délai de paiement, validité des
  proformas) ; taux de TVA et prix TTC ou HT ; moyens de paiement et le
  compte de chacun ; expéditeur des emails et jours de relance ; parts CNSS (% ou montant fixe, plafond) ;
  paiement par carte ; coordonnées de la société imprimées sur les
  documents.
- La page de paiement affiche ce qui a déjà été payé ou crédité et le solde
  dû.
- Ask me répond à « receivables », « overdue », « cash », « credit note »,
  « proforma », « next invoice number », « journal », « payroll ». Base :
  `supabase/schema11_books.sql` (fermée au public) ; code serveur :
  `supabase/functions/tt-finance/books.ts` ; page : `js/finance.js`.

---

# Partie C — Ce document : versions, téléchargement et retour arrière

- La source de chaque langue est un fichier texte dans `cahier/` du dépôt du
  site. Une **génération** le transforme en PDF et Word, archive cette version
  dans `cahier/versions/<version>/` et l'inscrit dans `cahier/versions.json`.
- La page du tableau de bord **Système → Cahier des charges** propose
  toujours la version *en vigueur* (français et anglais, PDF et Word) à une
  adresse fixe : un téléchargement est donc toujours à jour. Elle liste toutes
  les versions avec leur statut (*En vigueur* / *Archivée*) et leur période,
  en cartes ou en liste. Elle n'est pas sur le site public.
- L'accès est un droit comme tout module (*Cahier des charges* dans
  Équipe · Accès), par rôle ou par personne ; les responsables l'ont par
  défaut.
- **Retour arrière** : toute version antérieure peut redevenir la version en
  vigueur (GitHub → Actions → *Cahier des charges — rollback*, ou
  `node tools/cahier.mjs rollback V1.0`). Rien n'est supprimé : la version plus
  récente reste dans la liste et peut être rétablie de la même façon.
- Toute évolution du fonctionnement du système met à jour ce document (dans
  les deux langues) dans la même modification : Partie B, une ligne en
  Partie A si elle est notable, et une ligne datée en annexe.

---

# Annexe — Historique des versions

### V1.3 — 01/12/2026 (mise en service le 01/12/2026)

- Page Finance (la comptabilité) : réglages de l'exercice et de la numérotation, factures avec TVA par ligne, avoirs totaux ou partiels avec TVA annulée, correction de facture (avoir + nouvelle facture avec toutes les données), proformas, paiements partiels et remboursements, recouvrement avec ancienneté, relances par email, relevés et modèles, journal en partie double, grand livre, balance, compte de résultat, bilan, déclaration de TVA, plan comptable, clôture et verrouillage du mois, paie avec la CNSS, ratios de performance, graphiques interactifs et mode clair / sombre ; la page de paiement affiche le solde dû ; Ask me répond sur les créances, la trésorerie, les avoirs, la paie (04/12/2026, #33).
- Finance → Clients : liste des clients avec créances, retards et crédits non utilisés ; fiche client avec transactions, paiements du client avec le montant non utilisé et *Imputer* sur les factures ouvertes, relevé de compte avec solde progressif pour toute période, imprimé ou envoyé par email ; parts CNSS en % du salaire (avec plafond) ou en montant fixe, et montant par personne dans la Paie ; Ask me ouvre le relevé d'un client (04/12/2026, #33).
- Factures payées par carte : lien de paiement par facture fiscale (lien permanent, copie ou WhatsApp), page publique de paiement pay.html, paiement par la page Checkout hébergée de MontyPay avec notifications signées qui marquent la facture payée, vérification de l'état par sécurité, remboursements et annulations repris ; statut de paiement, filtre Paiement et tuile Impayé dans Analytique → Factures ; Payée / Non payée pour un paiement reçu autrement ; réglages du paiement par carte ; Ask me répond à « unpaid » (04/12/2026, #33).
- Les commandes de la boutique comptent comme factures dans Finance (Factures, Clients, relevé de compte, créances), payées ou à encaisser selon le statut de paiement de la boutique ; Facture fiscale depuis une commande ; le choix de commande lit les champs enregistrés de la commande (04/12/2026, #34).
- Numéros clients CU-000001… (nouvelle table tt_fin_customers, attribués une fois, les plus anciens d'abord, jamais réutilisés), affichés dans Clients, la fiche client, les relevés et les factures imprimées ; ligne Client dans la numérotation des documents ; Ask me ouvre un client par son numéro (04/12/2026, #35).
- Factures, avoirs, proformas et relevés dans une seule mise en page claire avec le logo sur fond blanc (badge d'état, colonnes De / Facturé à / Détails, tableau des lignes aligné, totaux avec Solde dû, pied de page), à l'écran et à l'impression ; la note de l'avoir explique les comptes en mots simples (04/12/2026, #35).
- Mise en page des documents revue : page plus claire avec le logo sur fond blanc, badge d'état, trois colonnes d'informations, bloc des totaux (04/12/2026, #36).

- Boutique en ligne connectée : commandes, clients et produits Shopify synchronisés toutes les 30 minutes dans la nouvelle page Ventes → Boutique Shopify, avec vues Liste (recherche, filtres, colonnes triables, totaux, CSV, vues enregistrées), tuiles et Synchroniser (01/12/2026, #16).
- Nouvelle permission *Boutique Shopify* (responsable par défaut) et code d'accès du personnel ; clé Shopify conservée sur le serveur, à expiration et renouvelée automatiquement, appels autorisés uniquement depuis le réseau du serveur (01/12/2026, #16).
- Ask me : réponses Shopify — commandes du jour, à expédier, clients par montant dépensé, produits en rupture, une commande par son numéro (01/12/2026, #16).
- Commandes en ligne transmises automatiquement dans Ventes → Commandes (en attente de confirmation, articles rattachés aux recettes liées, contrôle de stock), signalées instantanément par les webhooks Shopify ; annulation suivie ; alerte par son, message, notification sur l'ordinateur et journal des notifications (01/12/2026, #17).
- Produits Shopify reliés aux recettes de Recettes · BOM, avec + Recipe pour créer la recette à partir du produit (01/12/2026, #17).
- Site : menu tiré des produits en direct de la boutique avec Acheter en ligne (paiement Shopify), Épuisé, prix « À partir de » ; WhatsApp conservé (01/12/2026, #17).
- Tableau de bord : le bandeau du mode démonstration retiré du haut de chaque page (01/12/2026, #17).
- Chaque produit Shopify actif relié automatiquement à une recette (même identifiant ou même nom, sinon une recette créée à partir du produit), bouton Link all products to recipes ; l'article d'une commande en ligne sans recette voit sa recette créée à l'arrivée au lieu que la commande soit laissée de côté (01/12/2026, #18).
- Tableau de bord : plus d'activité d'exemple — commandes d'exemple (et le stock qu'elles avaient utilisé), demandes d'achat, réclamations, messages, notifications, factures fournisseurs, familles et enfants retirés, inscriptions aux programmes remises à zéro ; retirés une fois des navigateurs qui les avaient, les vrais enregistrements conservés ; Réinitialiser les données de démonstration retiré (01/12/2026, #19).
- Espace famille avec de vrais comptes (email + mot de passe) pour les parents et les médecins : fiches des enfants, annuaire des médecins (nom, zone, près de moi par distance), boutons message WhatsApp / appel WhatsApp / appel téléphonique, partage et arrêt du partage, espace médecin avec patients, notes, croissance, vaccins et mise à jour des allergies (tracée) ; règles d'accès appliquées dans la base (01/12/2026, #24).
- Tableau de bord : page Médecins pour valider, refuser ou suspendre les médecins avant leur apparition dans l'annuaire ; Ask me répond à « doctors to approve » (01/12/2026, #24).
- Tableau de bord : page Analytique (Finances) — vue d'ensemble avec graphiques, LTV & CAC avec dépenses marketing mensuelles, coûts à partir des recettes liées et compte de résultat mensuel avec charges d'exploitation, TVA par mois avec TVA sur achats, factures fiscales (numéros séquentiels, annulation, impression / PDF), demandes de facture des clients, rapport complet et exports CSV, réglages société, TVA et hypothèses de coût ; Ask me répond aux questions LTV, CAC, marge, TVA et facture (01/12/2026, #25).
- Site : page de demande de facture fiscale (invoice.html), liée en pied de chaque page (01/12/2026, #25).
- Tableau de bord : un lien qui ouvre directement une page (#shopify, #doctors, #analytics) ouvre bien cette page (01/12/2026, #25).
- Espace famille et espace médecin : onglet Photos (album privé par enfant, photos réduites avant l'envoi, légendes et dates) et une photo de profil pour chaque enfant, affichée partout où l'enfant apparaît (02/12/2026, #32).
- Espace médecin : espace de consultation avec choix multiples, phrases en un clic, dictée, notes vocales avec transcription automatique (stockage privé), percentiles en direct et prochaine visite en un clic ; plusieurs allergies ou pathologies ajoutées à la fois (02/12/2026, #31).
- Site, Contact : en-tête photo de la boutique en ligne avec boutons WhatsApp et Appeler, texte plus chaleureux et une rangée de photos de plats (02/12/2026, #31).
- Espace famille et espace médecin refaits dans le design de la démo de l'Espace famille, avec un vrai dossier clinique : courbes de croissance OMS (poids, taille, périmètre crânien, IMC) avec percentiles, z-scores et âge corrigé pour les prématurés, allergies / intolérances / pathologies / traitements structurés depuis des listes de choix (éléments propres au médecin conservés), visites planifiées et enregistrées avec constantes et notes SOAP et fichiers calendrier, calendrier vaccinal suggéré, étapes du développement, données de naissance, résumé imprimable ; tableau de bord médecin avec visites du jour, des 7 prochains jours, vaccins en retard et liste de patients avec recherche (02/12/2026, #30).
- Espace famille : nom, mobile et zone vides remplis automatiquement depuis Google et depuis la fiche client Shopify du parent (email confirmé uniquement) (02/12/2026, #29).
- Site : pages Politique de confidentialité (privacy.html) et Conditions d'utilisation (terms.html), liées en pied de chaque page et sur les écrans de création de compte ; nécessaires pour la connexion Google (02/12/2026, #28).
- Espace famille et page médecins : connexion ou création du compte avec Google (Continuer avec Google / S'inscrire avec Google) ; un nouveau parent est invité à ajouter un numéro de mobile ; messages clairs si la connexion Google est annulée ou pas encore activée (02/12/2026, #27).
- Site, Comment ça marche : en-tête photo de la boutique en ligne, une photo au-dessus de chacune des trois étapes, une rangée de photos de plats, un texte plus chaleureux et un bouton Commander sur WhatsApp (02/12/2026, #26).
- Site, Pourquoi nous : en-tête photo avec la couverture « why moms trust us » de la boutique en ligne, une introduction plus chaleureuse, un bouton Shark Tank et une rangée de photos de plats (01/12/2026, #23).
- Site, Accueil : image principale reprise de la photo du site de la boutique en ligne et bandeau photo « From our kitchen » des plats mis en avant par la boutique (01/12/2026, #22).
- Site, page Menu : bandeau photo avec recherche, boutons de catégorie avec leur nombre, tri (nos choix, prix, nom), fiches produit avec la photo de la boutique, badge d'âge, prix, Add to order / Choose size et un bouton WhatsApp, cartes d'attente pendant le chargement ; liste intégrée avec les photos de la boutique ; textes plus chaleureux et plus simples sur l'Accueil et le Menu (01/12/2026, #21).
- Site : l'apparence de la boutique en ligne — couleurs bleu marine et vert, police Poppins, sections, tuiles et boutons en couleur ; *As seen on Shark Tank* ouvre l'épisode de Shark Tank Liban sur YouTube, avec un bandeau Shark Tank sous l'en-tête de l'accueil et un lien sur Pourquoi nous (01/12/2026, #20).
- Site : photos de la page d'accueil (image principale et tuiles Purées, Finger food et Gâteaux) reprises des photos produits de la boutique en ligne (01/12/2026, #19).

### V1.2 — du 18/11/2026 au 30/11/2026 (mise en service le 18/11/2026)

- Affichage téléphone et tablette : barre en haut, menu en tiroir, barre du bas des pages favorites, pages compactes et fenêtres plein écran (19/11/2026).
- Journal d'activité : chaque clic, chaque champ modifié et chaque page ouverte sont enregistrés avec la personne, la date et l'heure, à côté des actions ; filtres par personne, page, type et période ; 5 000 dernières entrées conservées (18/11/2026).
- Vue Liste sur chaque page d'enregistrements (Recettes, Programmes par âge, ISO 22000, Équipe ajoutés ; Réquisitions, Fournisseurs, Notifications et Journal d'activité refaits) avec recherche, filtres, colonnes triables, nombres, totaux et CSV (18/11/2026).
- Stock : filtres par catégorie, emplacement, niveau de stock et réapprovisionnement automatique (18/11/2026).
- Vues enregistrées sur chaque page avec filtres, avec une vue par défaut par page (18/11/2026).
- Page d'accueil par personne (18/11/2026).
- Menu : groupes repliables, favoris, Trouver une page (Ctrl K), pages limitées aux accès de la personne (18/11/2026).
- Commandes : l'étape suivante (Confirmer, Envoyer en cuisine, Cuisine terminée → CQ, CQ conforme, Expédier, Livrée) est un bouton sur chaque commande — dans la barre en haut de la fenêtre, sur chaque carte du tableau et sur chaque ligne de la liste ; la Cuisine affiche les commandes confirmées qui attendent d'être envoyées, avec leur bouton Envoyer en cuisine (18/11/2026).
- Cuisine : les étapes démarrent seules l'une après l'autre, comptes à rebours en direct, l'alarme revient toutes les 30 s tant qu'une étape dépasse son temps avec un bandeau et Snooze 5 min, la commande passe seule au CQ quand toutes les étapes sont faites ; bouton d'étape suivante sur chaque carte en cuisine (18/11/2026).
- Cuisine : sélecteur « Le travail de qui » (mes étapes / une personne / sans personne) sur Tableau et Liste ; une commande en retard passe au rouge et fait sonner l'alarme toutes les 30 s, avec report de 5 min (18/11/2026).
- Cuisine terminée → CQ avec des étapes encore ouvertes demande confirmation et les clôture au nom de la personne ; une commande sortie de la cuisine ne garde jamais d'étape ouverte ; une cuisson ou un refroidissement clos sans température est signalé « CCP non enregistré » dans l'historique de la commande (18/11/2026).
- Formulaire CQ avant expédition (contrôles, poids ±5 %, température ≤ 5 °C, allergies de l'enfant, signature ; NON CONFORME garde la commande au CQ) ; lot créé au Conditionnement avec une étiquette imprimable par portion (18/11/2026).
- Menu : titres de groupes sans compteur (18/11/2026).
- Formulaire CQ : chaque point validé par un bouton OK / Not OK ; un bloc par produit avec son poids, sa température et les contrôles de sa recette ; Sign QC verrouillé tant que tout n'est pas rempli ; réglages CQ par recette (grammes de la portion, tolérance, température maximale, conservation, contrôles supplémentaires) (18/11/2026).
- Contrôle à la livraison (points OK / Not OK, température ≤ 8 °C, reçu par, signature) avant qu'une commande soit livrée ; résultat affiché dans la liste Livraison et sur la commande (18/11/2026).
- Preuve de livraison : photo et signature du client à l'écran sous une déclaration de réception (client absent : photo seule), conservées avec la commande (18/11/2026).
- Export des preuves de livraison : un fichier HTML (toutes les livraisons ou une commande) avec contrôles, photo, déclaration et signature (18/11/2026).
- Commandes : contrôle du stock à la prise de commande et à la confirmation ; un manque ouvre une réquisition d'achat pour la commande et bloque l'envoi en cuisine jusqu'à réception (dérogation super administrateur tracée) ; libération automatique à la réception (18/11/2026).
- Stock : Scan supplier invoice (photo ou PDF lu sur l'appareil) remplit le formulaire de facture — fournisseur, numéro, dates, lignes avec quantité, coût, lot, péremption ; vérifier et valider pour recevoir en stock ; scan conservé sur la facture (18/11/2026, #11).
- Formulaire de facture en tableau : plusieurs lignes sous un numéro de facture, collage depuis Excel ou une liste, liste déroulante des articles existants + Nouvel article ; noms proches reçus sur l'article existant, nouveaux articles créés après confirmation (18/11/2026, #11).
- Emplacement de rangement rempli automatiquement pour chaque lot reçu ; péremption par défaut selon la conservation habituelle de l'article (18/11/2026, #11).
- Fiche fournisseur : relevé de compte avec solde progressif et relevé imprimable, paiements avec mode et référence (paiements partiels), factures, articles fournis avec évolution des prix, coordonnées, ancienneté (18/11/2026, #11).
- Noms des enfants visibles seulement avec la permission et l'engagement de confidentialité RGPD signé ; code pour les autres ; allergies toujours visibles (18/11/2026, #11).
- Équipe & accès : création de rôles ; accès aux pages par rôle et par personne, chaque page listée automatiquement ; permissions par personne (18/11/2026, #11).

- Envoi en cuisine refusé faute de stock : ouvre la page Réquisitions sur cette commande, ses réquisitions surlignées en tête, au lieu d'un simple message (19/11/2026, #12).

- Cuisine : le Tableau devient un rail de bons par poste, dans le style du tableau des Commandes — chaque commande est un bon numéroté dans la colonne de son étape en cours, tâche en cours en haut (personne, minuteur, Démarrer / Terminé), étapes à venir dessous ; les panneaux complets passent dans une vue Détail (19/11/2026, #13).

- Cuisine : vue Bons — un bon par commande, côte à côte par ordre d'arrivée, comme le rail d'un restaurant ; la disposition (Tableau, Bons, Liste, Détail) est mémorisée par personne et peut être gardée dans une vue enregistrée par défaut ; l'ordre de passage se change en glissant un bon ou avec les flèches (19/11/2026, #14).
- Postes de cuisine par rôle (onglet Rôles, aussi à la création d'un rôle) en plus de ceux de la personne ; une entrée de menu par poste sous Cuisine pour les postes détenus, qui ouvre la Cuisine sur ce poste (maintenant / à venir) (19/11/2026, #14).

### V1.1 — du 01/11/2026 au 18/11/2026 (mise en service le 18/11/2026)

- Tableau de bord : refonte Équipe & Accès (cartes de rôles, interrupteurs de droits, icônes au trait) ; tableau des commandes par étape avec vues kanban et liste ; étapes de cuisine attribuées automatiquement à la confirmation (13/11/2026, #1).
- Expédition et livraison : indicateurs, livreur le moins occupé proposé, expédition en un geste, cartes « en route » avec heure d'arrivée et retard, liste des livreurs (13/11/2026, #2).
- Stock : fiches articles, liste « à traiter », réapprovisionnement automatique sous le minimum, registre des lots FEFO (13/11/2026, #3).
- Même design sur toutes les pages du tableau de bord ; recettes en fiches dépliables avec coût et marge ; avancement ISO 22000 par clause (13/11/2026, #4).
- Refonte du site avec logo sur chaque page ; création de l'Espace famille (journal alimentaire, aliments goûtés, étapes de diversification, croissance, album, vaccins, lien médecin) ; alerte STOP allergie dans les commandes et en cuisine ; alertes anniversaire et étapes (13/11/2026, #5).
- Base de données : tables de l'Espace famille avec confidentialité par famille, accès médecin par jeton, stockage privé des photos ; données du personnel fermées aux parents (13/11/2026, #6).
- Page d'accueil : section Espace famille et bouton dans l'en-tête (13/11/2026, #7).
- Assistant Aide sur chaque page (13/11/2026, #8).
- Espace famille : thème rose pour une fille, bleu pour un garçon (13/11/2026, #9).
- Un seul numéro de contact partout : +961 70 341 002 (13/11/2026, #10).
- Cahier des charges en français et en anglais, avec toutes les versions précédentes et retour arrière (18/11/2026).
- Le bouton Aide devient **Ask me** sur toutes les pages (18/11/2026).
- Ask me pour le personnel : mes commandes, livrées aujourd'hui, à préparer, prêtes / en route / en retard, un client, un produit, un ingrédient ou un numéro de commande — avec des liens qui ouvrent la page, la commande, la fiche client ou l'article (18/11/2026).
- Le cahier des charges quitte la page d'accueil publique pour le tableau de bord (Système → Cahier des charges), avec son propre droit d'accès, vues cartes et liste (18/11/2026).
- Stock : journal de tous les mouvements, vue Liste avec comptages, Rapport de consommation par article / commande / personne / jour / mois, export CSV (18/11/2026).
- Commandes : vue Liste complète (filtres, avancement cuisine, lot, livreur et heure d'arrivée, valeur, coût et marge, totaux, CSV, stock utilisé par la commande) (18/11/2026).
- Expédition et livraison : vue Liste de chaque livraison avec heures, résultat à l'heure, filtres, totaux et CSV (18/11/2026).
- Cuisine : vue Liste, une ligne par étape de production avec personne, poste, minuteur et Démarrer / Terminé, filtres (mes étapes, poste, en retard) et totaux (18/11/2026).

### V1.0 — 28/08/2026 (lancement de la plateforme)

- Site de la marque (Accueil, Menu, Pourquoi nous, Comment ça marche, Contact) avec commande par WhatsApp (28/08/2026).
- Tableau de bord des opérations : circuit des commandes, cuisine avec points HACCP, recettes · BOM avec coût complet, stock par lots en FEFO, réquisitions, fournisseurs et dettes, expédition avec heure d'arrivée, liste ISO 22000, registre des réclamations, messagerie, notifications, utilisateurs et droits (28/08/2026).
- Journal de toutes les actions avec date et heure ; rapport de projet *The Tiny Tummy Standard* (28/08/2026).
- Lien discret vers le tableau de bord en pied de page du site (28/08/2026).

---

*Pour le détail de chaque écran, ouvrir la page et cliquer sur **Ask me** :
l'aide intégrée reste la référence.*
