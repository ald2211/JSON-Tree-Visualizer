import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ReactFlowProvider } from '@xyflow/react'
import { GlobalContextProvider } from './context/GlobalContextProvider.jsx'
import { ToastContainer } from 'react-toastify';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GlobalContextProvider>
    <ReactFlowProvider>
    <App />
    </ReactFlowProvider>
    <ToastContainer />
    </GlobalContextProvider> 
  </StrictMode>,
)
