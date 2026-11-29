import type { ConfigContext, ExpoConfig } from 'expo/config';

// Source unique de la version : package.json (voir docs/VERSIONNAGE.md).
const pkg = require('./package.json') as { version: string };

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-rc\.(\d+))?$/;

/**
 * versionCode Android dérivé de x.y.z : x*1_000_000 + y*10_000 + z*100 + (rc ? N : 99).
 * Une pré-version rc.N passe avant la version finale, et le code ne recule jamais.
 */
export function androidVersionCode(version: string): number {
  const m = SEMVER.exec(version);
  if (!m) throw new Error(`Version invalide dans package.json : ${version}`);
  const [, x, y, z, rc] = m;
  const suffix = rc === undefined ? 99 : Number(rc);
  if (suffix > 98 && rc !== undefined) throw new Error('rc.N limité à 98');
  return Number(x) * 1_000_000 + Number(y) * 10_000 + Number(z) * 100 + suffix;
}

// Builds « preview » et « production » : app hors-ligne, la permission INTERNET est retirée.
// Les builds de développement la gardent (connexion au serveur Metro).
const offline = process.env.AXIS_OFFLINE === '1';

// Projet Expo (expo.dev, compte lyx-kail-tech). Identifiant public, pas un secret.
const EAS_PROJECT_ID = '4371fb29-4ea4-4da5-86fb-54defa074a2d';

// Permissions ajoutées par défaut par Expo et inutiles à Axis : retirées du manifeste.
const UNUSED_PERMISSIONS = [
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.SYSTEM_ALERT_WINDOW',
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Axis',
  slug: 'axis',
  owner: 'lyx-kail-tech',
  version: pkg.version,
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'axis',
  userInterfaceStyle: 'automatic',
  platforms: ['android', 'ios'],
  android: {
    package: 'tech.lyxkail.axis',
    versionCode: androidVersionCode(pkg.version),
    adaptiveIcon: {
      backgroundColor: '#2E3A6E',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    // Données de santé : pas de sauvegarde automatique Android vers le cloud.
    allowBackup: false,
    permissions: [],
    blockedPermissions: offline ? [...UNUSED_PERMISSIONS, 'android.permission.INTERNET'] : UNUSED_PERMISSIONS,
    predictiveBackGestureEnabled: false,
  },
  ios: {
    bundleIdentifier: 'tech.lyxkail.axis',
    buildNumber: pkg.version,
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#2E3A6E',
        image: './assets/images/splash-icon.png',
        imageWidth: 120,
      },
    ],
    ['expo-sqlite', { useSQLCipher: true }],
    ['expo-secure-store', { configureAndroidBackup: true }],
  ],
  extra: {
    ...config.extra,
    eas: { projectId: EAS_PROJECT_ID },
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
