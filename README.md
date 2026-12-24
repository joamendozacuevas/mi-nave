# Mi Nave · Gestor 3D de mantención — Honda CR-V 1999 (RD1)

## 🚗 [Abrir la app](https://joamendozacuevas.github.io/mi-nave/)
**https://joamendozacuevas.github.io/mi-nave/**

Los datos quedan guardados en cada navegador: usa **Exportar** e **Importar** para respaldarlos o pasarlos a otro equipo.

Cada `git push` a `main` vuelve a publicar la app (GitHub Actions).

<details>
<summary>Desarrollo local</summary>

```bash
npm install
npm run dev     # servidor local con recarga
npm test        # lógica de recordatorios y respaldo
npm run build   # genera dist/index.html (todo en un archivo)
```
</details>

## Cómo está hecho
| Archivo | Qué hace |
|---|---|
| `src/data.js` | Ficha, tareas y coordenadas de cada pin. **Aquí se agregan tareas.** |
| `src/logic.js` | Fechas, recordatorios y validación del respaldo (sin React, con tests) |
| `src/components/Car3D.jsx` | El auto: perfil lateral extruido + cajas y cilindros |
| `src/components/Tareas.jsx` | Lista, filtros, estados, costos y notas |

- **Silueta:** se dibuja el costado en 2D (`THREE.Shape`, con los pasos de rueda como arcos) y se extruye al ancho del auto.
- **Pines:** `<Html>` de drei pone un botón HTML en una coordenada 3D; se atenúa comparando hacia dónde mira el pin con la posición de la cámara (producto punto).
- **Un solo archivo:** `vite-plugin-singlefile` incrusta el JS y el CSS en el HTML.

> Ojo: este proyecto contiene la patente y el VIN. Si el repositorio es público, quedan visibles para cualquiera.
