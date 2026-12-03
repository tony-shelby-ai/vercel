#!/bin/zsh
# Double-clic : enregistre les modifications du site et les envoie sur GitHub
# (https://github.com/tony-shelby-ai/vercel). Ne met PAS le site en ligne : pour ça, publier.command.
cd "$(dirname "$0")"
git config credential.helper osxkeychain   # mémorise l'accès GitHub dans le trousseau du Mac

git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "Mise à jour du site ($(date '+%d/%m/%Y %H:%M'))" && echo "Modifications enregistrées."
fi

echo ""
echo "Envoi vers GitHub…"
echo "Si on te demande « Username » : ton nom d'utilisateur GitHub."
echo "Si on te demande « Password » : colle ton jeton GitHub (rien ne s'affiche, c'est normal)."
echo ""
if git push -u origin main; then
  echo ""
  echo "Terminé : https://github.com/tony-shelby-ai/vercel"
else
  echo ""
  echo "L'envoi a échoué. Fais une capture de cette fenêtre pour Claude."
fi
read -k 1 "?Appuie sur une touche pour fermer."
