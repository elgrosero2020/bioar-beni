import { speciesRegistry } from '../data/species/index.js';

/**
 * Obtiene una especie mediante su identificador interno.
 *
 * @param {string} id
 * @returns {Promise<Object>}
 */
export async function getSpecies(id) {
  if (!id) {
    throw new Error('Species ID is required.');
  }

  const species = speciesRegistry[id];

  if (!species) {
    throw new Error(`Species "${id}" not found.`);
  }

  return species;
}

/**
 * Devuelve todas las especies registradas.
 *
 * @returns {Promise<Object[]>}
 */
export async function getAllSpecies() {
  return Object.values(speciesRegistry);
}