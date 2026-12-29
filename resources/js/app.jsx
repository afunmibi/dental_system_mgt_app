import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../css/app.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import Main from './Main';

const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><Main /></React.StrictMode>);
