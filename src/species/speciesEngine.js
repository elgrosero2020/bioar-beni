import { speciesRegistry } from '../data/species/index.js';

/**
 * Obtiene una especie por su identificador.
 *
 * @param {string} id - Identificador único de la especie.
 * @returns {Promise<Object>} Información completa de la especie.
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