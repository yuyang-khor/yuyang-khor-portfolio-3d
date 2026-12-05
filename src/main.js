import './styles/main.css';
import { profileData } from './data/profile.js';
import { createPortfolioScene } from './three/SceneController.js';
import { mountPortfolioUI } from './ui/renderApp.js';

const canvas = document.getElementById('webgl-scene');
const appRoot = document.getElementById('app');

const scene = createPortfolioScene(canvas);
mountPortfolioUI(appRoot, profileData, {
  onSectionChange: (sectionId) => scene.setSection(sectionId),
  onScrollProgress: (progress) => scene.setScrollProgress(progress),
  onThemeChange: (theme) => scene.setTheme(theme),
});
