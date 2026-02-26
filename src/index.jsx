import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';

console.log('index.jsx loaded - attempting React setup...');

try {
  const rootElement = document.getElementById('root');
  console.log('Root element:', rootElement);

  if (!rootElement) {
    console.error('Root element not found!');
    document.body.innerHTML = '<div style="padding: 20px; color: red; font-size: 24px;">Root element not found!</div>';
  } else {
    console.log('Creating React root...');
    const root = ReactDOM.createRoot(rootElement);
    console.log('Rendering App component...');
    
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log('App component rendered successfully');
  }
} catch (error) {
  console.error('Error in index.jsx:', error);
  document.body.innerHTML = `<div style="padding: 20px; color: red; font-size: 24px;">Error: ${error.message}</div>`;
} 