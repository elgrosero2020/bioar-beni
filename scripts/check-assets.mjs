import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const speciesDirectory = join(root, 'src', 'data', 'species');
const publicDirectory = join(root, 'public');
const warnings = [];
const errors = [];
const species = [];

function assetPath(value, label) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    errors.push(`${label}: la ruta debe comenzar con /`);
    return null;
  }
  const path = resolve(publicDirectory, `.${value}`);
  if (!path.startsWith(`${publicDirectory}/`) && !path.startsWith(`${publicDirectory}\\`)) {
    errors.push(`${label}: ruta no permitida (${value})`);
    return null;
  }
  if (!existsSync(path) || !statSync(path).isFile()) {
    errors.push(`${label}: archivo inexistente (${value})`);
    return null;
  }
  return path;
}

for (const filename of readdirSync(speciesDirectory).filter((name) => name.endsWith('.json')).sort()) {
  try {
    const data = JSON.parse(readFileSync(join(speciesDirectory, filename), 'utf8'));
    const id = data.identity?.id;
    if (!id || !data.identity?.commonName) errors.push(`${filename}: identidad incompleta`);
    if (!Array.isArray(data.information?.characteristics) || !Array.isArray(data.information?.curiosities)) {
      errors.push(`${filename}: información incompleta`);
    }
    if (!Array.isArray(data.ar?.position) || data.ar.position.length !== 3 ||
        !Array.isArray(data.ar?.rotation) || data.ar.rotation.length !== 3) {
      errors.push(`${filename}: transformación AR inválida`);
    }

    const modelPath = assetPath(data.media?.model, `${filename} modelo`);
    assetPath(data.media?.targetImage, `${filename} imagen`);
    assetPath(data.ar?.target, `${filename} archivo .mind`);

    if (modelPath) {
      const header = readFileSync(modelPath).subarray(0, 12);
      if (header.toString('utf8', 0, 4) !== 'glTF' || header.readUInt32LE(4) !== 2) {
        errors.push(`${filename}: el modelo no parece un GLB versión 2 válido`);
      }
    }

    if (!Number.isInteger(data.ar?.targetIndex) || data.ar.targetIndex < 0) {
      errors.push(`${filename}: índice de marcador inválido`);
    }

    species.push(data);
  } catch (error) {
    errors.push(`${filename}: no se pudo analizar: ${error.message}`);
  }
}

const indices = species.map((entry) => entry.ar?.targetIndex).sort((a, b) => a - b);
const unique = new Set(indices);
if (indices.length !== unique.size) errors.push('Hay índices de marcador repetidos.');
if (indices.some((index, position) => index !== position)) {
  errors.push('Los índices de marcador no forman una secuencia 0, 1, 2...');
}
const targetSources = new Set(species.map((entry) => entry.ar?.target));
if (targetSources.size > 1) warnings.push('Las especies referencian archivos .mind diferentes; revisa la configuración.');

console.log(`BioAR Beni: ${species.length} especies verificadas.`);
for (const warning of warnings) console.warn(`AVISO: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length > 0) process.exitCode = 1;
else console.log('Verificación básica de rutas, modelos GLB e índices: correcta.');
