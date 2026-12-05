import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { attachRuntimeAuthorshipSignature } from './lib/authorshipSignature';

attachRuntimeAuthorshipSignature();

createRoot(document.getElementById('root')!).render(<App />);
