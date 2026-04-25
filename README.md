# Simulador de máquina de Turing

Aplicación web (React + Vite + TypeScript) en la carpeta `turing-app`.

## Dependencias

- **Node.js** 20 LTS o superior (incluye `npm`).

No hace falta instalar nada globalmente: las librerías del proyecto se declaran en `turing-app/package.json` y se instalan con el comando de abajo.

## Instalación y uso

```bash
cd turing-app
npm install
npm run dev
```

Abre en el navegador la URL que muestre Vite (suele ser `http://localhost:5173`).

**Scripts útiles** (desde `turing-app`):

- `npm run build` — genera la versión de producción en `turing-app/dist`
- `npm run preview` — sirve el build localmente para probarlo

## Subir el código a GitHub

Ese repositorio Git está en la carpeta `Turing` (la raíz del proyecto). Si haces `git push` y ves *No configured push destination*, es que aún no existe un remoto `origin`.

1. Crea en GitHub un repositorio **vacío** (sin README, sin .gitignore; puedes añadirlos después).
2. Desde `Turing` (valen también `turing-app/`, el repo es el mismo), enlázalo y sube la rama `main`:

   ```bash
   cd ruta/a/Turing
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```

3. Sustituye `TU_USUARIO` y `TU_REPOSITORIO` por tu usuario y el nombre del repo. Si usas **SSH** en lugar de HTTPS: `git@github.com:TU_USUARIO/TU_REPOSITORIO.git`.

**Con GitHub CLI** (después de `gh auth login`):

   ```bash
   cd ruta/a/Turing
   gh repo create turing-simulador -y --public --source=. --remote=origin --push
   ```

   Cambia `turing-simulador` por el nombre que quieras en tu cuenta.
