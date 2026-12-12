import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({
 root:fileURLToPath(new URL('.',import.meta.url)),base:'./',
 build:{outDir:'app/src/main/assets',emptyOutDir:true,target:'es2019',modulePreload:false},
});
