# Webflow Cloud host

What runs at https://mcgill-prototype.webflow.io. The prototype is static files; this Astro app
serves them from `public/` and adds one route, `/api/profiles`, which keeps community profiles in a
SQLite database (Webflow Cloud D1, binding `DB`) so every device sees the same profiles.

Every save is a new row in `profile_submissions`; nothing is overwritten or deleted. To see them,
open the app's environment in Webflow Cloud and go to Storage.

Deploy (the `webflow` branch of brandvm/mcgill-prototype is this folder plus the built prototype):

    cd apps/prototype && npm run build
    # copy this folder (minus node_modules, dist, .astro, .wrangler) to the branch root,
    # copy apps/prototype/dist to public/, and _headers to public/_headers
