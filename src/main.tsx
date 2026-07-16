import React from 'react';
import ReactDOM from 'react-dom/client';
import GeneratorDokumentov from './GeneratorDokumentov';

const el = document.getElementById('dg-app');
if (el && !(el as any).__mounted) {
  (el as any).__mounted = true;
  ReactDOM.createRoot(el).render(<GeneratorDokumentov />);
}
