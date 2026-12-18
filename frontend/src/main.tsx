import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { store } from './store';
import './styles/global.css';

const queryClient = new QueryClient();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Provider store={store}><QueryClientProvider client={queryClient}><BrowserRouter><App /><Toaster position="bottom-right" /></BrowserRouter></QueryClientProvider></Provider></React.StrictMode>,
);
