#!/bin/zsh
# Double-clic : enregistre le jeton API Conversions Meta dans Vercel, puis remet le site en ligne.
# Le jeton n'est écrit dans aucun fichier : il part directement chez Vercel.
cd "$(dirname "$0")"
V() { npx --yes vercel@latest "$@"; }

if ! V whoami >/dev/null 2>&1; then
  echo "Connexion à Vercel nécessaire (une seule fois)…"
  V login || exit 1
fi
if [ ! -f .vercel/project.json ]; then
  V link --yes --project hellomedia-agency --scope hello-media || exit 1
fi

echo ""
echo "Colle le jeton Meta (Cmd+V) puis appuie sur Entrée."
echo "(Rien ne s'affiche pendant que tu colles : c'est normal.)"
read -rs "TOKEN?Jeton : "
echo ""
TOKEN="${TOKEN//[[:space:]]/}"
if [ ${#TOKEN} -lt 50 ]; then
  echo "Le jeton semble vide ou incomplet. Relance le fichier et recolle-le."
  read -k 1 "?Appuie sur une touche pour fermer."; exit 1
fi

# Remplace un éventuel ancien jeton, puis enregistre le nouveau
V env rm META_CAPI_TOKEN production --yes --scope hello-media --confirm-name META_CAPI_TOKEN >/dev/null 2>&1
printf %s "$TOKEN" | V env add META_CAPI_TOKEN production --scope hello-media >/dev/null 2>&1
unset TOKEN

if V env ls production --scope hello-media 2>/dev/null | grep -q META_CAPI_TOKEN; then
  echo "Jeton enregistré dans Vercel."
else
  echo "Échec de l'enregistrement du jeton. Fais une capture de cette fenêtre pour Claude."
  read -k 1 "?Appuie sur une touche pour fermer."; exit 1
fi

echo "Mise en ligne du site (1 à 2 minutes)…"
V deploy --prod --yes --scope hello-media >/dev/null 2>&1 && echo "Site remis en ligne." || echo "La mise en ligne a échoué : lance publier.command."
echo ""
echo "Terminé. Tu peux fermer cette fenêtre et prévenir Claude."
read -k 1 "?Appuie sur une touche pour fermer."
