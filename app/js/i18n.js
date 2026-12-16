// Languages of the interface (View ▸ Language). t(text) gives the English text in the language chosen, from its
// dictionary (app/js/i18n/<code>.js: { "English": "Translation" }); anything not in it stays English. Labels made of
// parts ("Features ▸ Fillet…", "● Shaded") are translated part by part.
//
// Only what is shown is translated: commands keep their English names inside (macros, shortcuts and the command
// search use them), and documents are the same in every language.
export const LANGUAGES = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español']];

let lang = 'en', dict = null;

export const language = () => lang;
export function t(s) {
  if (!dict || s == null) return s;
  const str = String(s);
  const hit = dict[str];
  if (hit != null) return hit;
  const m = /^([●　\s]*)([\s\S]*?)(…?)$/.exec(str);
  const pre = m[1], core = m[2], ell = m[3];
  if (core.includes(' ▸ ')) return pre + core.split(' ▸ ').map((x) => dict[x] ?? dict[x + '…']?.replace(/…$/, '') ?? x).join(' ▸ ') + ell;
  if (pre || ell) { const c = dict[core]; if (c != null) return pre + c + ell; }
  // (a count after it: "Mates (2)")
  const n = /^(.*?)(\s?\(\d+\))$/.exec(str);
  if (n && dict[n[1]] != null) return dict[n[1]] + n[2];
  return str;
}

// The language set (loading its dictionary); the 'razorcad-lang' event tells the interface to draw itself again.
export async function setLanguage(code) {
  const known = LANGUAGES.some(([c]) => c === code) ? code : 'en';
  if (known === 'en') dict = null;
  else {
    try { dict = (await import(`./i18n/${known}.js`)).default; } catch { dict = null; return setLanguage('en'); }
  }
  lang = known;
  document.documentElement.lang = known;
  window.dispatchEvent(new CustomEvent('razorcad-lang', { detail: known }));
  return known;
}

// Traduction des panneaux : textes affichés dans #pm sans passer par t()
const RULES = [
  [/^Dimension ID (\S+): type it in another value to drive it from this one\. Click the tag to rename\.$/, (m) => `Repère de cote ${m[1]} : saisissez-le dans une autre valeur pour la piloter. Cliquez sur l'étiquette pour renommer.`],
  [/^(.*) in the manual \(F1\)$/, (m) => `${t(m[1])} dans le manuel (F1)`],
  // lot 8
  [/^Copy (\d+): ([\s\S]*)$/, (m) => `Copie ${m[1]} : ${t(m[2])}`],
  [/^(\d+) cop(?:y|ies) at the sketch points$/, (m) => `${m[1]} copie(s) aux points de l'esquisse`],
  [/^(\d+) cop(?:y|ies) from the table$/, (m) => `${m[1]} copie(s) d'après le tableau`],
  [/^(\d+) cop(?:y|ies) along the curve$/, (m) => `${m[1]} copie(s) le long de la courbe`],
  [/^(\d+) cop(?:y|ies) over the face$/, (m) => `${m[1]} copie(s) sur la face`],
  [/^Row (\d+) of the table needs x, y and optionally an angle$/, (m) => `Ligne ${m[1]} du tableau : x, y et éventuellement un angle`],
  [/^Row (\d+) of the table is not numbers$/, (m) => `Ligne ${m[1]} du tableau : valeurs non numériques`],
  [/^(\d+) faces? drafted (.+)°$/, (m) => `${m[1]} face(s) dépouillée(s) de ${m[2]}°`],
  [/^(\d+) segments?, (.+) thick, volume (.+)$/, (m) => `${m[1]} segment(s), épaisseur ${m[2]}, volume ${m[3]}`],
];
// lot 13 : messages à variables (gabarits ; ${} = valeur, {n} = groupe n, {pn} = s si n >= 2, {tn} = t(groupe n))
const TPL = [
[
"${} point${} on a face of ${}. Click more on the same face; clicking another face starts again.",
"{1} point{p1} sur une face de {3}. Cliquez-en d'autres sur la même face ; cliquer sur une autre face recommence."
],
[
"${} deleted (the fasteners in it are kept).",
"{1} supprimé (la visserie qu'il contient est conservée)."
],
[
"Copy of ${}",
"Copie de {1}"
],
[
"Copy of ${} (${})",
"Copie de {1} ({2})"
],
[
"Building ${} parts…",
"Construction de {1} pièces…"
],
[
"${} could not be built: ${}",
"{1} n'a pas pu être construit : {2}"
],
[
"Speed mode: the parts are shown simplified (${} → ${} triangles); a component selected is loaded in full.",
"Mode rapide : pièces affichées simplifiées ({1} → {2} triangles) ; un composant sélectionné est chargé en entier."
],
[
"Speed mode off: the parts are shown in full (${} triangles).",
"Mode rapide désactivé : pièces affichées en entier ({1} triangles)."
],
[
"A large assembly (${} triangles): View ▸ Speed Mode shows it faster.",
"Grand assemblage ({1} triangles) : Affichage ▸ Mode rapide l'affiche plus vite."
],
[
"${} mate${} a face or edge that is no longer in its part (it keeps its last position for now). Edit the mate to pick it again, or suppress or delete it.",
"{1} contrainte(s) : une face ou une arête n'est plus dans sa pièce (position conservée pour l'instant). Modifiez la contrainte pour la resélectionner, ou désactivez-la ou supprimez-la."
],
[
"Vertex of ${}",
"Sommet de {1}"
],
[
"Edge of ${}",
"Arête de {1}"
],
[
"Face of ${}",
"Face de {1}"
],
[
"${} hidden component${} shown.",
"{1} composant{p1} masqué{p1} réaffiché{p1}."
],
[
"Isolated: ${} — the other components are hidden while you work on ${}.",
"Isolé : {1} — les autres composants sont masqués pendant que vous travaillez sur {2}."
],
[
"${} selected — right-click for more, or M to mate it.",
"{1} sélectionné — clic droit pour plus d'options, ou M pour le contraindre."
],
[
"${} selected — M mates the first two.",
"{1} sélectionnés — M contraint les deux premiers."
],
[
"${}: its Front, Top and Right planes mated to the assembly's.",
"{1} : ses plans Face, Dessus et Droite sont contraints à ceux de l'assemblage."
],
[
"${} is fixed (right-click ▸ Float to move it).",
"{1} est fixe (clic droit ▸ Libérer pour le déplacer)."
],
[
"Stopped at a collision: ${}.",
"Arrêt à une collision : {1}."
],
[
"${} moved (stopped at a collision).",
"{1} déplacé (arrêté à une collision)."
],
[
"${} selected — drag it to move it (Alt+drag turns it), right-click for more.",
"{1} sélectionné — faites-le glisser pour le déplacer (Alt+glisser le fait tourner), clic droit pour plus d'options."
],
[
"Could not insert it: ${}",
"Insertion impossible : {1}"
],
[
"Into the selected hole (Ø${}${}), mated to it: the size is picked to fit it.",
"Dans le perçage sélectionné (Ø{1}{2}), contraint : la taille est choisie pour s'y ajuster."
],
[
"Into all ${} matching holes of the part",
"Dans les {1} perçages correspondants de la pièce"
],
[
"${} component${} inserted into ${}, mated to ${}.",
"{1} composant{p1} inséré{p1} dans {t3}, contraint{p1} à {4}."
],
[
"${} part variable${} set from the assembly.",
"{1} variable{p1} de pièce définie{p1} depuis l'assemblage."
],
[
"${} variable${} set in the open parts: save them to keep it.",
"{1} variable{p1} définie{p1} dans les pièces ouvertes : enregistrez-les pour la conserver."
],
[
"The assembly is ${} up, as the part is.",
"L'assemblage est {1} vers le haut, comme la pièce."
],
[
"${} inserted and fixed at the origin (the first component).${} Insert more, then mate them.",
"{1} inséré et fixé à l'origine (premier composant).{2} Insérez-en d'autres, puis contraignez-les."
],
[
"${} inserted. Drag it into place or add mates.",
"{1} inséré. Faites-le glisser en place ou ajoutez des contraintes."
],
[
"${} deleted (with its mates).",
"{1} supprimé (avec ses contraintes)."
],
[
"${} part${} numbered.",
"{1} pièce{p1} numérotée{p1}."
],
[
"Put the components back at ${}",
"Remettre les composants à {1}"
],
[
"${} kept: a drawing view can show it as an alternate position.",
"{1} conservée : une vue de mise en plan peut l'afficher comme position alternative."
],
[
"Editing ${}: there are no other parts to show with it.",
"Édition de {1} : aucune autre pièce à afficher avec elle."
],
[
"${} made in place: fixed at the assembly's origin, so its coordinates are the assembly's.",
"{1} créé en place : fixé à l'origine de l'assemblage, ses coordonnées sont celles de l'assemblage."
],
[
"Editing ${}, made in ${}: its origin is the assembly's",
"Édition de {1}, créé dans {2} : son origine est celle de l'assemblage"
],
[
"${}: click Sketch on a plane, or on a face of the other parts (see-through), and model it in place. Back to the Assembly when done.",
"{1} : cliquez Esquisse sur un plan, ou sur une face des autres pièces (en transparence), et modélisez en place. Retour à l'assemblage une fois terminé."
],
[
"These can't be brought into ${} as context: each would make a circular reference, so they are left out.",
"Ceux-ci ne peuvent pas être importés dans {1} comme contexte : chacun créerait une référence circulaire, ils sont donc ignorés."
],
[
"${}: another instance of ${} itself",
"{1} : une autre instance de {2} elle-même"
],
[
"${}: ${} already takes its shape from ${}",
"{1} : {2} prend déjà sa forme de {3}"
],
[
"Edit ${} in Context",
"Modifier {1} en contexte"
],
[
"Editing ${} in ${}: features go into ${}",
"Édition de {1} dans {2} : les fonctions vont dans {3}"
],
[
"${} could not come into context: ${}",
"{1} n'a pas pu être importé en contexte : {2}"
],
[
"Editing ${} in context: ${} part${} in as transparent context bodies. Sketch on them, use their edges or extrude up to them; they are left out of the part in the assembly. Save the part to update the assembly.",
"Édition de {1} en contexte : {2} pièce{p2} importée{p2} comme corps de contexte transparents. Esquissez dessus, utilisez leurs arêtes ou extrudez jusqu'à elles ; elles sont exclues de la pièce dans l'assemblage. Enregistrez la pièce pour mettre à jour l'assemblage."
],
[
"Editing the layout of ${}: its origin is the assembly's",
"Édition de la mise en place de {1} : son origine est celle de l'assemblage"
],
[
"${} fastener${} put in (${} stack${} had one already or no fit).",
"{1} élément{p1} de visserie posé{p1} ({3} empilement{p3} en avait déjà ou sans ajustement possible)."
],
[
"${} component${}: ${}. Copies are fixed and follow their seeds.${}",
"{1} composant{p1} : {3}. Les copies sont fixes et suivent leurs originaux.{4}"
],
[
"${} deleted (with its copies).",
"{1} supprimé (avec ses copies)."
],
[
"${} is an envelope: a reference, kept out of the BOM and mass.",
"{1} est une enveloppe : une référence, exclue de la nomenclature et de la masse."
],
[
"${} is an ordinary component again.",
"{1} est de nouveau un composant ordinaire."
],
[
"Interference Check failed: ${}",
"Échec de la détection d'interférences : {1}"
],
[
"${} interference${} (shown in red):",
"{1} interférence{p1} (en rouge) :"
],
[
"${} components at the top level, ${} different parts and sub-assemblies${}. Click a column heading to change the columns. Masses come from the parts' materials; costs from their Cost property.",
"{1} composants au premier niveau, {2} pièces et sous-assemblages différents{3}. Cliquez un titre de colonne pour changer les colonnes. Les masses viennent des matériaux des pièces ; les coûts de leur propriété Coût."
],
[
"STEP saved: ${} part${}, ${} component${}${}.",
"STEP enregistré : {1} pièce{p1}, {3} composant{p3}{5}."
],
[
"STEP export failed: ${}",
"Échec de l'export STEP : {1}"
],
[
"has ${} part${} and sub-assembl${} that are only inside it.",
"contient {1} pièce{p1} et sous-assemblage{p1} qui ne sont que dedans."
],
[
"Saved ${} (as one file: the separate files were not written)",
"{1} enregistré (en un seul fichier : les fichiers séparés n'ont pas été écrits)"
],
[
"and ${} part and sub-assembly file${} beside it",
"et {1} fichier{p1} de pièce et de sous-assemblage à côté"
],
[
"Save failed: ${}",
"Échec de l'enregistrement : {1}"
],
[
"Collect Files failed: ${}",
"Échec du rassemblement des fichiers : {1}"
],
[
"Collect Files: ${} file${} written${}.",
"Rassembler les fichiers : {1} fichier{p1} écrit{p1}{3}."
],
[
"${} already in the assembly's folder.",
"{1} déjà dans le dossier de l'assemblage."
],
[
"Replace ${} with the parts and sub-assemblies of this assembly?",
"Remplacer {1} par les pièces et sous-assemblages de cet assemblage ?"
],
[
"Saving ${} (${} of ${})…",
"Enregistrement de {1} ({2} sur {3})…"
],
[
"${} degree${} of freedom left among the floating components",
"{1} degré{p1} de liberté restant parmi les composants flottants"
],
[
"${} mate${} lost a face",
"{1} contrainte{p1} : face perdue"
],
[
"In ${}: open it to change it",
"Dans {1} : ouvrez-le pour le modifier"
],
[
"${} (a feature of ${}): double-click to edit the part",
"{1} (fonction de {2}) : double-clic pour modifier la pièce"
],
[
"${}'s own ${}: it moves with it. Click it to select it, or to mate it while making a mate.",
"{1} : {2} propre — il se déplace avec lui. Cliquez dessus pour le sélectionner, ou pour le contraindre lors d'une contrainte."
],
[
"Under defined: it can still move (${} degree${} of freedom) — drag it, or add mates",
"Sous-contraint : peut encore bouger ({1} degré{p1} de liberté) — faites-le glisser ou ajoutez des contraintes"
],
[
"Assembly Features (${})",
"Fonctions d'assemblage ({1})"
],
[
"Cuts ${} — double-click to edit",
"Enlèvements {1} — double-clic pour modifier"
],
[
"Exploded Views (${})",
"Vues éclatées ({1})"
],
[
"${} step${} — double-click to ${}",
"{1} étape{p1} — double-clic pour {t3}"
],
[
"Motion Studies (${})",
"Études de mouvement ({1})"
],
[
"${} is empty${}",
"{1} est vide{2}"
],
[
"${} belongs to a view that was deleted",
"{1} appartient à une vue supprimée"
],
[
"${} has no dimensions (its sizes are given in other views)",
"{1} n'a pas de cotes (ses dimensions sont données dans d'autres vues)"
],
[
"${} has no dimensions",
"{1} n'a pas de cotes"
],
[
"${} has ${} dimensions: some could go in another view",
"{1} a {2} cotes : certaines pourraient aller dans une autre vue"
],
[
"a position (${}) is not dimensioned",
"une position ({1}) n'est pas cotée"
],
[
"the overall ${} (${}) is not dimensioned",
"la dimension hors tout {1} ({2}) n'est pas cotée"
],
[
"hole Ø${}${} has no diameter or hole callout",
"le perçage Ø{1}{2} n'a ni cote de diamètre ni annotation de perçage"
],
[
"radius R${}${} is not dimensioned",
"le rayon R{1}{2} n'est pas coté"
],
[
"a hole position (${}) is not dimensioned",
"une position de perçage ({1}) n'est pas cotée"
],
[
"·  cut ${} ${}, ${} pierce${}",
"·  découpe {1} {2}, {3} perçage{p3}"
],
[
"Could not make the cut list: ${}",
"Impossible de créer la liste de débit : {1}"
],
[
"Building ${} for the drawing…",
"Tracé de {1} pour la mise en plan…"
],
[
"Could not make the drawing views: ${}",
"Impossible de créer les vues : {1}"
],
[
"${} lies over ${}: drag it to a clear spot (Ctrl+Z takes it away)",
"{1} chevauche {2} : faites-le glisser vers un endroit libre (Ctrl+Z l'annule)"
],
[
"${} has no clear spot on ${}: wherever it goes it lies over the title block or another view.",
"{1} n'a pas d'emplacement libre sur {2} : où qu'il soit, il chevauche le cartouche ou une autre vue."
],
[
"${} doesn't fit",
"{1} ne tient pas"
],
[
"Scale ${} down to ${} : ${}",
"Réduire l'échelle {1} à {2} : {3}"
],
[
"Use a larger sheet (${})",
"Utiliser une feuille plus grande ({1})"
],
[
"Scaled down to ${} : ${}.",
"Échelle réduite à {1} : {2}."
],
[
"Sheet made ${}.",
"Feuille passée en {1}."
],
[
"${} moved clear of the title block and the other views: drag it if you'd like it elsewhere.",
"{1} déplacé à l'écart du cartouche et des autres vues : faites-le glisser si vous le voulez ailleurs."
],
[
"Scale (now ${})…",
"Échelle (actuellement {1})…"
],
[
"Edit \"${}\" of ${}…",
"Modifier « {1} » de {2}…"
],
[
"Could not open file: ${}",
"Impossible d'ouvrir le fichier : {1}"
],
[
"Section View ${}-${}",
"Vue en coupe {1}-{2}"
],
[
"Detail View ${}",
"Vue de détail {1}"
],
[
"Auxiliary View ${}",
"Vue auxiliaire {1}"
],
[
"Balloon ${} placed. Click the next part, or Esc to finish.",
"Bulle {1} placée. Cliquez la pièce suivante, ou Échap pour terminer."
],
[
"to the selected view${}",
"sur la vue sélectionnée{1}"
],
[
"${} dimension${} added${}. Drag them to tidy up; Ctrl+Z takes them all away.",
"{1} cote{p1} ajoutée{p1}{3}. Faites-les glisser pour ranger ; Ctrl+Z les retire toutes."
],
[
"Add Missing Dimensions (${})",
"Ajouter les cotes manquantes ({1})"
],
[
"Check Drawing: ${} to fix, ${} to look at.",
"Vérification de la mise en plan : {1} à corriger, {2} à examiner."
],
[
"${} could not be read: ${}",
"{1} n'a pas pu être lu : {2}"
],
[
"${} has nothing RazorCAD can draw",
"{1} n'a rien que RazorCAD sache dessiner"
],
[
"${} placed (${} items${}): drag it where you want it; right-click it to scale it.",
"{1} placé ({2} éléments{3}) : faites-le glisser où vous voulez ; clic droit pour le mettre à l'échelle."
],
[
"Bill of materials added (${} items): drag it where you want it. Right-click it to show the sub-assemblies' parts.",
"Nomenclature ajoutée ({1} éléments) : faites-la glisser où vous voulez. Clic droit pour afficher les pièces des sous-assemblages."
],
[
"Hole table added (${} hole${} in ${}): drag it where you want it.",
"Table de perçages ajoutée ({1} perçage{p1} dans {3}) : faites-la glisser où vous voulez."
],
[
"DXF export failed: ${}",
"Échec de l'export DXF : {1}"
],
[
"Drawing View${}",
"Vue de mise en plan{1}"
],
[
"${} projected / section view${} made from it removed (Ctrl+Z brings them back).",
"{1} vue{p1} projetée{p1} ou en coupe supprimée{p1} avec elle (Ctrl+Z les rétablit)."
],
[
"${} is independent now (at ${}): drag it, scale it (View Properties) or right-click ▸ Move to Sheet.",
"{1} est maintenant indépendante (à {2}) : faites-la glisser, mettez-la à l'échelle (Propriétés de la vue) ou clic droit ▸ Déplacer vers la feuille."
],
[
"Move ${}${} to:",
"Déplacer {1}{2} vers :"
],
[
"${} moved to ${}.",
"Déplacement de {1} vers {2} effectué."
],
[
"Template saved: ${} — choose it in File ▸ New Drawing.",
"Modèle enregistré : {1} — choisissez-le dans Fichier ▸ Nouvelle mise en plan."
],
[
"Could not save the template: ${}",
"Impossible d'enregistrer le modèle : {1}"
],
[
"Template changed to ${}. Edit ▸ Undo goes back.",
"Modèle changé en {1}. Édition ▸ Annuler revient en arrière."
],
[
"Template saved ${}",
"Modèle enregistré {1}"
],
[
"PDF export failed: ${}",
"Échec de l'export PDF : {1}"
],
[
"Sheet scale ${} (Sheet Properties to change it).",
"Échelle de la feuille {1} (Propriétés de la feuille pour la changer)."
],
[
"Front, top and side views, laid out for ${} angle projection (Sheet Properties).",
"Vues de face, de dessus et de côté, disposées pour une projection au {t1} dièdre (Propriétés de la feuille)."
],
[
"Section ${}-${} of its parent view.",
"Coupe {1}-{2} de sa vue parente."
],
[
"Detail ${} of its parent view.",
"Détail {1} de sa vue parente."
],
[
"Sheet metal body ${}",
"Corps de tôlerie {1}"
],
[
", cut length ${} mm (${} pierces)",
", longueur de découpe {1} mm ({2} perçages)"
],
[
"The flat pattern no longer matches the part (${} changed it).",
"Le développé ne correspond plus à la pièce ({1} l'a modifié)."
],
[
"Flat size ${} × ${} mm, thickness ${} mm, K-factor ${}, bend radius ${} mm${}. Seen from the ${} face (part: Body Properties ▸ Flat pattern seen from).${}",
"Développé {1} × {2} mm, épaisseur {3} mm, facteur K {4}, rayon de pliage {5} mm{6}. Vu depuis la face {7} (pièce : Propriétés du corps ▸ Développé vu depuis).{8}"
],
[
"Drawn fast: lines are as exact as the 3D view's, and where they turn hidden to about ${} mm.",
"Tracé rapide : les lignes sont aussi exactes que celles de la vue 3D, et là où elles deviennent cachées à environ {1} mm près."
],
[
"Scales together with ${}${}.",
"S'échelonne avec {1}{2}."
],
[
"${} kept. Right-click it in the tree to collapse, explode or animate it.",
"{1} conservée. Clic droit dans l'arbre pour la rassembler, l'éclater ou l'animer."
],
[
"Along a face's normal (now ${})",
"Selon la normale d'une face (actuellement {1})"
],
[
"Explode Steps (${})",
"Étapes d'éclatement ({1})"
],
[
"Choose the component ${} moves",
"Choisissez le composant que {1} déplace"
],
[
"${} is fixed: float it, or drive another component",
"{1} est fixe : libérez-le, ou pilotez un autre composant"
],
[
"Choose the axis (or face) ${} moves ${} by",
"Choisissez l'axe (ou la face) que {1} déplace de {2}"
],
[
"Driver ${}: ${} is moved by another driver already",
"Moteur {1} : {2} est déjà déplacé par un autre moteur"
],
[
"The mates can't follow past step ${} of ${} (${})",
"Les contraintes ne peuvent pas suivre au-delà de l'étape {1} sur {2} ({3})"
],
[
"${} kept: double-click it in the tree to play it.",
"{1} conservée : double-cliquez dessus dans l'arbre pour la lire."
],
[
"Driver ${}",
"Moteur {1}"
],
[
"Collision at step ${}: ${}${}.",
"Collision à l'étape {1} : {2}{3}."
],
[
"Least clearance ${} mm, at step ${} (from the display meshes).",
"Jeu minimal {1} mm, à l'étape {2} (d'après les maillages d'affichage)."
],
[
"${} steps worked out. Drag the slider to go through them; Space plays and stops.",
"{1} étapes calculées. Faites glisser le curseur pour les parcourir ; Espace lance et arrête."
],
[
"Revision ${} recorded.",
"Révision {1} enregistrée."
],
["Rebuild ${} ms · ${} errors", "Reconstruction {1} ms · {2} erreurs"],
["Rebuild ${} ms · ${} error", "Reconstruction {1} ms · {2} erreur"],
["Rebuild ${} ms", "Reconstruction {1} ms"],
["Rebuilding ${}…", "Reconstruction de {1}…"],
["Building ${}…", "Construction de {1}…"],
["Meshing body ${} of ${}…", "Maillage du corps {1} sur {2}…"],
["Reading ${}…", "Lecture de {1}…"],
["Exporting ${}…", "Export de {1}…"],
["Exported ${}", "Exporté : {1}"],
["Opened ${}", "Ouvert : {1}"],
["Editing ${}", "Édition : {1}"],
["Grid ${} mm", "Grille {1} mm"],
["${}: set parameters, then click ✔ (or press Enter).", "{1} : réglez les paramètres, puis cliquez ✔ (ou appuyez sur Entrée)."],
["${} saved. Choose a feature such as Extrude to use it.", "{1} enregistrée. Choisissez une fonction comme Extrusion pour l'utiliser."],
["${} selected. Click Sketch to start a sketch on it.", "{t1} sélectionné. Cliquez Esquisse pour y démarrer une esquisse."],
["${} moved.", "{1} déplacé."],
["${} floating: it moves within its mates.", "{1} flottant : il se déplace dans ses contraintes."],
["${} fixed where it is.", "{1} fixé là où il est."],
["Face area ${} mm² · Ctrl+click a second face for the distance or angle between them", "Aire de la face {1} mm² · Ctrl+clic sur une seconde face pour la distance ou l'angle entre elles"],
["Context from ${}: ${} items brought up to date.", "Contexte de {1} : {2} éléments mis à jour."],
["Context from ${}: 1 item brought up to date.", "Contexte de {1} : 1 élément mis à jour."],
["Context: ${}", "Contexte : {1}"],
["Configuration: ${}", "Configuration : {t1}"],
["Body Properties… (Context: ${})", "Propriétés du corps… (Contexte : {1})"],
["Selected Entities (${})", "Entités sélectionnées ({1})"],
["Coincident (on curve): ${}", "Coïncident (sur la courbe) : {1}"],
["Horizontal: ${}", "Horizontale : {1}"],
["${} segments on ${} edges: ${} bends", "{1} segments sur {2} arêtes : {3} plis"],
["${} segments on ${} edge: ${} bends", "{1} segments sur {2} arête : {3} plis"],
["${} members: ${}", "{1} profilés : {2}"],
["${} member: ${}", "{1} profilé : {2}"],
["${}. Cylindrical face of ${}", "{1}. Face cylindrique de {2}"],
["${}. Planar face of ${}", "{1}. Face plane de {2}"],
["Concentric${}", "Concentrique{1}"],
["• Coincident ${} · type a size", "• Coïncident {1} · saisissez une taille"],
["◦ On edge ${} · type a size", "◦ Sur l'arête {1} · saisissez une taille"],
["◦ On curve ${} · type a size", "◦ Sur la courbe {1} · saisissez une taille"],
["• Coincident ${}", "• Coïncident {1}"],
["◦ On edge ${}", "◦ Sur l'arête {1}"],
["◦ On curve ${}", "◦ Sur la courbe {1}"],
["${} · type a size", "{1} · saisissez une taille"],
["Area ${} mm²", "Aire {1} mm²"],
["Profile ${}", "Profil {1}"],
[", mean ${}", ", moyenne {1}"],
["Worst case: ${} to ${}", "Pire cas : {1} à {2}"],
["Statistical (RSS): ${} to ${}", "Statistique (RSS) : {1} à {2}"],
["${} interferences (shown in red on the model):", "{1} interférences (en rouge sur le modèle) :"],
["1 interference (shown in red on the model):", "1 interférence (en rouge sur le modèle) :"],
["${}: not saved yet", "{t1} : pas encore enregistré"],
["Under defined: ${} degrees of freedom Hidden (click the eye, or right-click ▸ Show)", "Sous-défini : {1} degrés de liberté Masqué (cliquez l'œil, ou clic droit ▸ Afficher)"],
["Under defined: 1 degree of freedom Hidden (click the eye, or right-click ▸ Show)", "Sous-défini : 1 degré de liberté Masqué (cliquez l'œil, ou clic droit ▸ Afficher)"],
["Under defined: ${} degrees of freedom", "Sous-défini : {1} degrés de liberté"],
["Under defined: 1 degree of freedom", "Sous-défini : 1 degré de liberté"],
["${} (sheet metal, ${} mm, ${} bends) Material: ${} (part material) Double-click to rename, right-click for Body Properties", "{1} (tôlerie, {2} mm, {3} plis) Matériau : {t4} (matériau de la pièce) Double-clic pour renommer, clic droit pour les propriétés du corps"],
["${} (sheet metal, ${} mm, 1 bend) Material: ${} (part material) Double-click to rename, right-click for Body Properties", "{1} (tôlerie, {2} mm, 1 pli) Matériau : {t3} (matériau de la pièce) Double-clic pour renommer, clic droit pour les propriétés du corps"],
["${} Material: ${} (part material) Double-click to rename, right-click for Body Properties", "{1} Matériau : {t2} (matériau de la pièce) Double-clic pour renommer, clic droit pour les propriétés du corps"],
["Select a plane or flat face to sketch the profile on; ${} continues when you exit the sketch.", "Sélectionnez un plan ou une face plane pour esquisser le profil ; {t1} continue quand vous quittez l'esquisse."],
["Overhangs: green fine, amber within 10° of the ${}° limit, red over it (needs support). Click Overhang Map again to turn it off.", "Surplombs : vert correct, orange à moins de 10° de la limite de {1}°, rouge au-delà (support nécessaire). Cliquez de nouveau sur Carte des surplombs pour la désactiver."],
["Curvature: blue flat → green → yellow → red tightest (red: radius ${} mm or less). Click Curvature again to turn it off.", "Courbure : bleu plat → vert → jaune → rouge le plus serré (rouge : rayon {1} mm ou moins). Cliquez de nouveau sur Courbure pour la désactiver."],
["Draft analysis: green ≥ ${}° draft toward the pull direction, red ≥ ${}° away from it, yellow needs draft. Click Draft Analysis again to turn it off.", "Analyse de dépouille : vert ≥ {1}° de dépouille vers la direction de démoulage, rouge ≥ {2}° à l'opposé, jaune à dépouiller. Cliquez de nouveau sur Analyse de dépouille pour la désactiver."],
["Thickness: red under ${} mm, blue over ${} mm, green to yellow between. Walls ${} to ${} mm; ${} % too thin, ${} % too thick. Click again to turn it off.", "Épaisseur : rouge sous {1} mm, bleu au-dessus de {2} mm, du vert au jaune entre les deux. Parois de {3} à {4} mm ; {5} % trop minces, {6} % trop épaisses. Cliquez de nouveau pour désactiver."],
["Thickness: red under ${} mm, blue over ${} mm, green to yellow between. Walls ${} to ${} mm. Click again to turn it off.", "Épaisseur : rouge sous {1} mm, bleu au-dessus de {2} mm, du vert au jaune entre les deux. Parois de {3} à {4} mm. Cliquez de nouveau pour désactiver."],
["Thickness: red under ${} mm, blue over ${} mm, green to yellow between. Walls not found; ${} % too thin, ${} % too thick. Click again to turn it off.", "Épaisseur : rouge sous {1} mm, bleu au-dessus de {2} mm, du vert au jaune entre les deux. Parois introuvables ; {3} % trop minces, {4} % trop épaisses. Cliquez de nouveau pour désactiver."],
["Thickness: red under ${} mm, blue over ${} mm, green to yellow between. Walls not found. Click again to turn it off.", "Épaisseur : rouge sous {1} mm, bleu au-dessus de {2} mm, du vert au jaune entre les deux. Parois introuvables. Cliquez de nouveau pour désactiver."],
["Undercut check: green free along the pull direction, blue free against it, red undercut (${} % of the surface): the mould cannot release it either way. Click again to turn it off.", "Contrôle des contre-dépouilles : vert libre dans la direction de démoulage, bleu libre à l'opposé, rouge en contre-dépouille ({1} % de la surface) : le moule ne peut pas la démouler dans les deux sens. Cliquez de nouveau pour désactiver."],
["${} (${} × ${} × ${} mm) (check the size)", "{1} ({2} × {3} × {4} mm) (vérifier les dimensions)"],
["Saved ${}. Print it, then try each peg (left to right: press, snug, sliding, loose) in the holes. Set each fit to the gap of the peg that fitted that way (a peg's gap is (6 − its diameter) / 2): the profile's fits change, and Fit Clearance uses them.", "Enregistré {1}. Imprimez-le, puis essayez chaque ergot (de gauche à droite : à force, serré, glissant, libre) dans les trous. Réglez chaque ajustement sur le jeu de l'ergot qui convenait ainsi (le jeu d'un ergot est (6 − son diamètre) / 2) : les ajustements du profil changent, et Jeu d'ajustement les utilise."]
];
for (const [en, fr] of TPL) {
  const rx = new RegExp('^' + en.split('${}').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$');
  RULES.push([rx, (m) => fr.replace(/\{([pt]?)(\d+)\}/g, (_, k, n) => (k === 'p' ? (Number(m[n]) >= 2 ? 's' : '') : k === 't' ? t(m[n]) : m[n]))]);
}
RULES.push([/^(\d+) points?, (\d+) lines?(?:, (\d+) arcs?)?(?:, (\d+) circles?)?(?:, (\d+) construction)?\. Each connected run of lines and arcs is one curve \(a sweep path, a pipe route, structural members…\); runs with arcs keep their arcs \(no extra bends\)\.$/, (m) => `${m[1]} point${m[1] >= 2 ? 's' : ''}, ${m[2]} ligne${m[2] >= 2 ? 's' : ''}${m[3] ? `, ${m[3]} arc${m[3] >= 2 ? 's' : ''}` : ''}${m[4] ? `, ${m[4]} cercle${m[4] >= 2 ? 's' : ''}` : ''}${m[5] ? `, ${m[5]} construction` : ''}. Chaque suite connexe de lignes et d'arcs est une courbe (une trajectoire de balayage, un tracé de tuyauterie, des éléments de structure…) ; les suites avec arcs gardent leurs arcs (pas de pliages supplémentaires).`]);
// Relevé à l'usage (outil de traduction, inactif par défaut) : i18nLog(true) l'active (mémorisé), i18nMiss() télécharge la
// liste des textes affichés en anglais (nombre, conteneur, texte), i18nMissClear() la vide, i18nLog(false) le désactive.
const LOG_KEY = 'rzc_i18n_log', MISS_KEY = 'rzc_i18n_miss';
let logOn = false, missObs = null, missBuf = null, missTimer = 0, frSet = null, frDict = null;
try { logOn = localStorage.getItem(LOG_KEY) === '1'; } catch { /* storage unavailable */ }
const EN_W = /\b(the|an?|to|of|is|are|and|or|for|with|click|select|there|not|first|then|in|on|it|this|that|from|by|be|you|use|add|no|has|have|was|will|can|all|each|one|two|your)\b/gi;
const FR_W = /\b(le|la|les|des|du|une?|et|ou|pour|dans|sur|avec|aucun|aucune|cliquez|sélectionnez|est|sont|pas|ce|cette|ces|vers|par)\b|[éèêàùçôî]/gi;
function missCheck(s, el, attr) {
  if (!s || lang === 'en' || !dict) return;
  const core = s.trim();
  if (core.length < 3 || !/[A-Za-z]{3}/.test(core) || t(core) !== core) return;
  if (frDict !== dict) { frDict = dict; frSet = new Set(Object.values(dict)); }
  if (frSet.has(core)) return;
  if (lang === 'fr') for (const [re] of RULES) if (re.test(core)) return;
  const en = (core.match(EN_W) || []).length, fr = (core.match(FR_W) || []).length;
  if (fr > en || el.closest?.('textarea, code, [contenteditable]')) return;
  const where = (el.closest?.('[id]')?.id || el.tagName) + (attr ? '@' + attr : '');
  if (!missBuf) { try { missBuf = JSON.parse(localStorage.getItem(MISS_KEY) || '{}'); } catch { missBuf = {}; } }
  const k = core.slice(0, 500);
  if (!missBuf[k]) { if (Object.keys(missBuf).length >= 6000) return; missBuf[k] = [0, where]; }
  missBuf[k][0]++;
  clearTimeout(missTimer);
  missTimer = setTimeout(() => { try { localStorage.setItem(MISS_KEY, JSON.stringify(missBuf)); } catch { /* full */ } }, 1500);
}
function missScan(n) {
  if (n.nodeType === 3) { if (n.parentElement) missCheck(n.textContent, n.parentElement); }
  else if (n.nodeType === 1) {
    for (const a of ['title', 'placeholder']) missCheck(n.getAttribute(a), n, a);
    n.childNodes.forEach(missScan);
  }
}
function missStart() {
  if (missObs || typeof document === 'undefined' || !document.body) return;
  missObs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'attributes') missCheck(m.target.getAttribute(m.attributeName), m.target, m.attributeName);
      else if (m.type === 'characterData') { if (m.target.parentElement) missCheck(m.target.textContent, m.target.parentElement); }
      else m.addedNodes.forEach(missScan);
    }
  });
  missObs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
  missScan(document.body);
}
if (typeof window !== 'undefined') {
  window.i18nLog = (on = true) => {
    logOn = !!on;
    try { localStorage.setItem(LOG_KEY, logOn ? '1' : '0'); } catch { /* ignore */ }
    if (logOn) missStart(); else if (missObs) { missObs.disconnect(); missObs = null; }
    return logOn ? 'Relevé activé : utilisez RazorCAD normalement, puis i18nMiss()' : 'Relevé désactivé';
  };
  window.i18nMiss = () => {
    try { if (missBuf) localStorage.setItem(MISS_KEY, JSON.stringify(missBuf)); else missBuf = JSON.parse(localStorage.getItem(MISS_KEY) || '{}'); } catch { /* ignore */ }
    const rows = Object.entries(missBuf || {}).sort((a, b) => b[1][0] - a[1][0]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map(([k, [n, w]]) => n + '\t' + w + '\t' + k.replace(/\s+/g, ' ')).join('\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'releve_i18n.txt'; document.body.appendChild(a); a.click(); a.remove();
    return rows.length + ' textes';
  };
  window.i18nMissClear = () => { missBuf = {}; try { localStorage.removeItem(MISS_KEY); } catch { /* ignore */ } return 'Relevé vidé'; };
  window.addEventListener('razorcad-lang', () => { if (logOn) { missStart(); setTimeout(() => missScan(document.body), 800); } });
  if (logOn) setTimeout(missStart, 0);
}
function trDom(s) {
  if (!s) return s;
  const core = s.trim();
  if (!core) return s;
  let out = t(core);
  if (out === core && lang === 'fr') for (const [re, f] of RULES) { const m = re.exec(core); if (m) { out = f(m); break; } }
  return out === core ? s : s.replace(core, () => out);
}
function trNode(n) {
  if (n.nodeType === 3) {
    const e = n.parentElement;
    if (!e || e.closest('textarea, code')) return;
    if (e.tagName === 'OPTION' && !e.hasAttribute('value')) e.setAttribute('value', n.textContent);
    const v = trDom(n.textContent);
    if (v !== n.textContent) n.textContent = v;
  } else if (n.nodeType === 1) {
    for (const a of ['title', 'placeholder']) {
      const old = n.getAttribute(a), v = trDom(old);
      if (v !== old) n.setAttribute(a, v);
    }
    n.childNodes.forEach(trNode);
  }
}
const OBS_SEL = '#pm, #toast, #status-msg, #vp-banner, #modal-root, #ctxmenu, #confirm-corner, #progress, #labels, #hud, #tree, #status-grid, #status-mode, #status-rebuild, #status-up, #status-units, #lp-tabs, #helppanel, #claude-panel, #cm-tabs, #cm-buttons, #dropdown';
const inScope = (n) => { const e = n.nodeType === 1 ? n : n.parentElement; return !!e && (!!e.closest(OBS_SEL) || !e.closest('[id]')); };
function trAttrs(e) {
  for (const a of ['title', 'placeholder']) {
    const old = e.getAttribute(a), v = trDom(old);
    if (old && v !== old) e.setAttribute(a, v);
  }
}
if (typeof document !== 'undefined') {
  new MutationObserver((list) => {
    if (!dict) return;
    for (const m of list) {
      if (m.type === 'attributes') trAttrs(m.target);
      else if (inScope(m.target)) m.addedNodes.forEach(trNode);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
  window.addEventListener('razorcad-lang', () => {
    if (!dict) return;
    document.querySelectorAll(OBS_SEL).forEach(trNode);
    document.querySelectorAll('[title], [placeholder]').forEach(trAttrs);
  });
}
