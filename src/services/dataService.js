import { readFile } from 'fs/promises';
import { join } from 'path';
import { config } from '../config/index.js';

/**
 * Reads and parses games data from JSON file
 * @returns {Promise<Array>} Array of game objects
 */
export async function getGames() {
  try {
    const filePath = join(config.dataDir, 'games.json');
    const data = await readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading games.json:', error);
    throw new Error('Failed to load games data');
  }
}

/**
 * Reads and combines site data with games
 * @returns {Promise<Object>} Combined data object
 */
export async function getSiteData() {
  try {
    const filePath = join(config.dataDir, 'data.json');
    const data = await readFile(filePath, 'utf-8');
    const siteData = JSON.parse(data);
    siteData.games = await getGames();
    return siteData;
  } catch (error) {
    console.error('Error reading data.json:', error);
    throw new Error('Failed to load site data');
  }
}

