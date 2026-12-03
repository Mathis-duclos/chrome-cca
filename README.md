# Chrome · Site de la cellule de communication du CCA

Site du Hackathon AURORA (MMI Bordeaux, 3-4 décembre 2026).

- `index.html` : page d'accueil (SOC-03) avec la galerie (EVT01-C)
- `css/style.css` : la DA se règle via les variables `:root` en haut du fichier
- `js/main.js` : menu mobile et lightbox de la galerie
- `assets/img/` : logo et visuels (provisoires pour l'instant)

Site statique, sans build : déployable tel quel sur GitHub Pages ou Netlify.

## Publier une mise à jour de l’alerte

Pour activer l’édition du titre et du message depuis l’administration, appliquer la migration `supabase/migrations/202612030001_alerte_site.sql` au projet Supabase du site. La rubrique « Dernière alerte » permet ensuite d’enregistrer le texte visible à l’accueil. Les changements apparaissent au prochain chargement de la page.

Pour activer le changement de statut depuis l’accueil, appliquer ensuite la migration `supabase/migrations/202612030002_publication_alerte.sql`. Une fois connecté à l’administration, revenir à l’accueil et cliquer sur l’étiquette « Confidentiel » ou « Public ». Le statut est enregistré dans Supabase et s’applique au prochain chargement de la page pour tous les visiteurs.

Après application de la migration `supabase/migrations/202612030003_visibilite_alerte.sql`, le bouton « Retirer l’alerte du site » dans l’administration masque complètement le bandeau. Le bouton « Réafficher l’alerte » remet en ligne le texte et le statut enregistrés.

Ajouter les bulletins autorisés dans `bulletins` dans `js/alerte.js`, puis redéployer le site. Les dates suivent le format `AAAA-MM-JJ` et le site affiche les bulletins du plus récent au plus ancien lorsque le statut est public.

Avant validation, conserver les détails sous embargo en dehors des fichiers servis par le site et du dépôt public.

## Page EVA en direct

`eva.html` suit la sortie extravéhiculaire du secteur 7 au format « live » de presse (styles dans `css/eva.css`). Le contenu se règle dans l'objet `EVA` en haut de `js/eva.js` et ne contient que ce que l'équipe a transmis :

- `updates` : une entrée par transmission. `publie` est la date et l'heure de publication sur le site (« AAAA-MM-JJTHH:MM »), affichée dans le fil ;
- `donnees` : les observations transmises ;
- `medias` : les images reçues (`{ src, titre, legende }`). Tant que la liste est vide, la page affiche « Aucune image reçue pour le moment » ;
- `statut` : passer à `"terminee"` à la fin de la sortie.

### Carte interactive du parcours

En haut de `eva.html`, la carte interactive du secteur 7 (Leaflet, chargé depuis jsDelivr ; script `js/carte-eva.js`, plan de fond `assets/img/secteur7-plan.svg`) se construit à partir du même objet `EVA`. On peut zoomer, déplacer la carte et ouvrir la fiche de chaque étape ou point d'intérêt :

- une étape avec `carte: [x, y]` place un point numéroté et prolonge le parcours ; la dernière étape placée est la position actuelle des astronautes ;
- une étape avec `poi: "id"` est rattachée à un point d'intérêt de `EVA.pois` (`type` : Observation, Prélèvement, Image…) ;
- échelle du plan : 300 unités = 200 m.

### Visualiseur du signal

Section `eva.html#signal` (lien « Signal » dans le menu), script `js/signal.js`. Réglages dans `EVA.signal` de `js/eva.js` : `periode` (47 s) et `depuis` (publication de la découverte, point de départ du compteur). Protocole NOVA : ne pas employer les mots vie, extraterrestre, alien, organisme ou créature dans les textes.
