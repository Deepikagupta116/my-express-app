import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// This line of code connects your React application to the index.html file.
// It tells React to take the component from App.jsx and display it inside
// the <div id="root"> element in index.html.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
