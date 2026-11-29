/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import appConfig, { androidVersionCode } from '../app.config';
import exercises from '../src/content/exercises.fr.json';
import principles from '../src/content/principles.fr.json';

const root = join(__dirname, '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const SEMVER = /^\d+\.\d+\.\d+(-rc\.\d+)?$/;

describe('versionnage (docs/VERSIONNAGE.md)', () => {
  it('package.json porte une version x.y.z', () => {
    expect(pkg.version).toMatch(SEMVER);
  });

  it('app.config reprend exactement la version de package.json', () => {
    const cfg = appConfig({ config: {} } as never);
    expect(cfg.version).toBe(pkg.version);
    expect(cfg.android?.versionCode).toBe(androidVersionCode(pkg.version));
  });

  it('le versionCode Android ne recule jamais', () => {
    expect(androidVersionCode('0.1.0-rc.1')).toBeLessThan(androidVersionCode('0.1.0'));
    expect(androidVersionCode('0.1.0')).toBeLessThan(androidVersionCode('0.1.1'));
    expect(androidVersionCode('0.9.99')).toBeLessThan(androidVersionCode('0.10.0'));
    expect(androidVersionCode('0.99.0')).toBeLessThan(androidVersionCode('1.0.0'));
    expect(() => androidVersionCode('1.0')).toThrow();
  });

  it('le CHANGELOG a une section « Non publié » et une entrée pour la version courante', () => {
    expect(changelog).toMatch(/^## \[Non publié\]/m);
    expect(changelog).toContain(`## [${pkg.version}] - `);
  });

  it('les fichiers de contenu partagent le même format x.y.z', () => {
    expect(exercises.formatVersion).toMatch(/^\d+\.\d+\.\d+$/);
    expect(principles.formatVersion).toBe(exercises.formatVersion);
  });
});
