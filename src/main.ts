import { App } from './App';

/**
 * Main application entry point
 * Initializes the Color Palette Picker application
 */

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

function initializeApp(): void {
  try {
    console.log('Color Palette Picker - Initializing...');
    
    // Create and initialize the application
    const app = new App();
    
    // Make app available globally for debugging (optional)
    (window as any).app = app;
    
    console.log('Color Palette Picker - Ready!');
  } catch (error) {
    console.error('Failed to initialize application:', error);
    
    // Display error message to user
    const appContainer = document.getElementById('app');
    if (appContainer) {
      appContainer.innerHTML = `
        <div style="padding: 20px; text-align: center; color: #e74c3c;">
          <h2>Failed to Initialize Application</h2>
          <p>An error occurred while starting the Color Palette Picker.</p>
          <p>Please refresh the page to try again.</p>
          <pre style="text-align: left; background: #f5f5f5; padding: 10px; border-radius: 4px; overflow: auto;">
            ${error instanceof Error ? error.message : 'Unknown error'}
          </pre>
        </div>
      `;
    }
  }
}
