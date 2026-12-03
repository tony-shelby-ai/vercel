#!/bin/zsh
# Double-clic : met en ligne le site sur https://hellomedia-agency.com
# Première fois seulement : se connecter à Vercel (une page s'ouvre dans le navigateur).
cd "$(dirname "$0")"
if ! npx --yes vercel@latest whoami >/dev/null 2>&1; then
  echo "Connexion à Vercel nécessaire (une seule fois)…"
  npx --yes vercel@latest login || exit 1
fi
if [ ! -f .vercel/project.json ]; then
  npx --yes vercel@latest link --yes --project hellomedia-agency --scope hello-media || exit 1
fi
npx --yes vercel@latest deploy --prod --yes --scope hello-media
echo ""
echo "Terminé. Vérifie : https://hellomedia-agency.com/fr/"
read -k 1 "?Appuie sur une touche pour fermer."
