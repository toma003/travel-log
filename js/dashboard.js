/* 
   DASHBOARD MAIN ENTRY
   Loads all modular dashboard controllers
 */

import { initViewAndFilters, filterCards, sortCards } from './dashboard/filters.js';
import { initVibeManager } from './dashboard/vibes.js';
import { initStoryGallery } from './dashboard/gallery.js';
import { initMemoryCrud } from './dashboard/memories.js';

document.addEventListener('DOMContentLoaded', () => {
    initViewAndFilters();
    initVibeManager();
    initStoryGallery();
    initMemoryCrud({ filterCards, sortCards });
});