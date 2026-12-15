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
]
];
for (const [en, fr] of TPL) {
  const rx = new RegExp('^' + en.split('${}').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$');
  RULES.push([rx, (m) => fr.replace(/\{([pt]?)(\d+)\}/g, (_, k, n) => (k === 'p' ? (Number(m[n]) >= 2 ? 's' : '') : k === 't' ? t(m[n]) : m[n]))]);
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
if (typeof document !== 'undefined') {
  new MutationObserver((list) => {
    if (!dict) return;
    for (const m of list) if (m.target.closest?.('#pm, #toast, #status-msg, #vp-banner, #modal-root, #ctxmenu, #confirm-corner, #progress')) m.addedNodes.forEach(trNode);
  }).observe(document.documentElement, { childList: true, subtree: true });
}
