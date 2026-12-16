# Suite

Suite is an open-source productivity and project management platform for individuals, teams, and businesses. This repository contains the Suite web application.

## Development

Requirements: Node.js 22 or newer.

```sh
npm install
cp .env.example .env.local
npm run dev
```

The app can run without integration credentials while developing its interface. Supabase and Stripe configuration is documented in [INTEGRATIONS.md](INTEGRATIONS.md).

## Architecture

- `src/routes` maps URL paths to solution layouts.
- `src/layouts` contains the shared app and authentication layouts.
- `src/schema/solutions` declares each solution's content areas and objects.
- `src/schema/objects` and `src/schema/properties` define reusable object and field schemas.
- `src/components/SolutionView.jsx` renders solution navigation, forms, and tables from those definitions.

See [design guidelines](docs/design-guidelines.md) for shared interface conventions.

## License

The project intends to be open source. The repository license has not been selected yet.
