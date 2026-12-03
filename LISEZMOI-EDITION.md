# Modifier le site hellomedia-agency.com

## Où sont les textes
- Français : `fr/index.html`
- Anglais : `en/index.html`
- Polonais : `pl/index.html`
- Pages légales : FR `mentions-legales.html`, `confidentialite.html` ; EN `en/legal-notice.html`, `en/privacy.html` ; PL `pl/nota-prawna.html`, `pl/polityka-prywatnosci.html`
- Bandeau cookies (textes FR/EN/PL) : `assets/site.js`
- Vidéos témoignage : `assets/temoignage-viken.mp4` (FR), `-en.mp4`, `-pl.mp4`
- Images et vidéo : `assets/`

Les trois langues sont des fichiers séparés : une modification en français ne change pas l'anglais ni le polonais. Penser à reporter la modification dans les trois (ou demander à Claude).

## Modifier un texte soi-même
1. Ouvrir le fichier avec TextEdit (Format > Convertir au format texte) ou VS Code.
2. Chercher la phrase (Cmd+F), la remplacer. Ne toucher qu'au texte entre les balises `<...>`.
3. Vérifier en local si besoin (Claude Code : aperçu « hello-media-site-v2 », http://localhost:8480/fr/).

## Mettre en ligne
Double-cliquer sur `publier.command`. La première fois, une page Vercel s'ouvre pour se connecter (compte membre de l'équipe Hello Media). Environ 1 minute.
Si une mise en ligne casse quelque chose : dans Vercel, projet hellomedia-agency > Deployments > version précédente > « Promote to Production ».

## Demander à Claude
« Dans le site hellomedia-agency, remplace X par Y dans les trois langues, puis publie. »

## Réservations (Calendly) et mesure
- Les boutons « Réserver mon appel » ouvrent Calendly dans une fenêtre sur le site. Pour changer le lien Calendly, remplace l'adresse `https://calendly.com/...` dans les 3 pages `fr/`, `en/`, `pl/index.html` (garde l'attribut `data-cta`).
- Mesure, seulement après « Accepter » sur le bandeau cookies : clic sur un bouton = « Contact » (Meta) et `cta_click` (GA4) ; réservation confirmée = « Schedule » (Meta) et `generate_lead` (GA4).
- Jeton Meta de l'API Conversions : à changer seulement s'il expire, en double-cliquant sur `activer-capi.command`.

## GitHub
- Le code du site est aussi sur https://github.com/tony-shelby-ai/vercel (copie de sauvegarde et historique des versions).
- Après une modification : double-clic sur `envoyer-github.command` (envoie sur GitHub), puis sur `publier.command` (met en ligne).

## Référencement (SEO et IA)
- Ne pas supprimer : `google8285499579ffd6ec.html` (vérification Google Search Console), le fichier `.txt` au nom en chiffres et lettres (clé IndexNow pour Bing), `llms.txt` (résumé pour les assistants IA), `robots.txt`, `sitemap.xml`.
- Si tu modifies une offre, un chiffre ou la FAQ : mets aussi à jour `llms.txt` et le bloc `application/ld+json` en haut de la page (demande à Claude).
- L'adresse hellomedia-agency.com renvoie vers /fr/, /en/ ou /pl/ selon la langue du navigateur (réglage dans `vercel.json`).
