# Blocs — passe de finition

## Défauts trouvés
- Textes au tutoiement (règles, fin de niveau) ; règles sans mention des pièces grisées.
- Fenêtre de fin : espaces parasites (le style `#over div` s'appliquait aussi au score) ; plateau impossible à revoir après une défaite.
- Pièces du plateau de réserve petites ; aucun retour à la pose ni quand un dépôt est refusé.
- Paysage : onglets de mode relégués sous les boutons.
- Avertissement console « touchend non annulable » après un glisser (anti double-tap).
- Animations canvas non coupées par `prefers-reduced-motion`.

## Corrections
- Vouvoiement, apostrophes ’, règle sur les pièces grisées et le compteur de plateaux.
- Fenêtre de fin resserrée, bouton « Voir le plateau » (ferme la fenêtre ; « Nouvelle partie » reste disponible).
- Pièces de réserve ×1,2 plus grandes, réserve plus basse ; petit « pop » à la pose, secousse (+ vibration) de la pièce si le dépôt sur le plateau est refusé.
- Paysage : modes/niveaux/progression sous le titre, commandes à gauche, plateau à droite.
- `e.cancelable` dans l'anti double-tap ; `RM` coupe pose, disparition et secousse en mouvement réduit.
- `role="img"` sur le plateau.

## Inchangé (volontairement)
Règles, génération (suite de pièces du jour, niveaux), clés localStorage. Archive `?d=20261201` : état identique à l'original (comparé via copie d'origine sur 8178).

## Tests
390×844, 320×568, 844×390, thème clair : aucune erreur (hors police Google). Parties jouées au doigt (CDP touch) jusqu'à la fin en Libre et Du jour ; niveau 1 objectif atteint → « Terminer » → victoire ; niveau 150 (chargement du paquet) joué jusqu'à l'échec ; reprise après rechargement OK ; pas de débordement horizontal à 320 px.

## Difficulté
Pas de paliers de difficulté en Du jour/Libre (une seule partie sans fin) : rien à mesurer. Les niveaux (objectifs, pièces) n'ont pas été remesurés ; non modifiés.
