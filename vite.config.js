import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],root:'client',base:'./',build:{outDir:'../dist',emptyOutDir:true},server:{proxy:{'/api':'http://localhost:10000','/sources':'http://localhost:10000'}}});
