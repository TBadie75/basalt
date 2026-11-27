# BASALT Platform

Socle Next.js et TypeScript de la plateforme BASALT. Le dépôt contient la page de démarrage, le conteneur et des scénarios d’isolation sur des données fictives.

## Démarrage local

Avec Node.js 24, depuis la racine du dépôt :

```sh
npm ci
npm run dev
```

La page s’ouvre sur `http://localhost:3000`. La sonde `/healthz.txt` renvoie `ok`.

## Vérifications

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Le workflow GitHub Actions exécute ces vérifications. Vitest contrôle le catalogue de scénarios d’isolation. Playwright vérifie la page et la sonde sur le build autonome.

## Conteneur

```sh
docker build -t basalt-lot0 .
docker run --rm -p 127.0.0.1:3101:8080 basalt-lot0
```

La sonde est disponible sur `http://127.0.0.1:3101/healthz.txt`.
