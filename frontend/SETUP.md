# Setup Instructions

## NPM Cache Permission Issue

If you encounter an npm cache permission error during installation, run:

```bash
sudo chown -R $(whoami) ~/.npm
```

Then retry the installation:

```bash
npm install
```

## Alternative: Use a Different Package Manager

If npm continues to have issues, you can use yarn or pnpm:

### Using Yarn

```bash
npm install -g yarn
yarn install
yarn dev
```

### Using pnpm

```bash
npm install -g pnpm
pnpm install
pnpm dev
```

## Verification

After successful installation, verify the setup:

```bash
npm run build
npm test
```

The build should complete without errors, and the test suite should run (even if no tests exist yet).
