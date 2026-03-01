
import React from 'react';
import { createRoot } from 'react-dom/client'; // Import from react-dom/client
import App from './_chrono_appV1.jsx';

// Use createRoot to render your app
const rootElement = document.getElementById('root');
const root = createRoot(rootElement!);
root.render(<App />);


