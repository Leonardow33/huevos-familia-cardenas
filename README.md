# Familia Cardenas: huevos a domicilio

Página: https://leonardow33.github.io/huevos-familia-cardenas/

## Cambiar precios o productos
Abre `index.html`, busca `PARA CAMBIAR PRECIOS` y edita la lista.
Usa `null` en `precio` cuando el precio se consulta. Actualiza también los precios del bloque `<noscript>`.
Al guardar en la rama `main`, la página se actualiza sola en un par de minutos.

## Registro de pedidos en Google Sheets
- `google/Codigo.gs` es una copia del código que va en Extensiones > Apps Script de la hoja.
- `HOJA_URL`, en `index.html`, es el enlace de la aplicación web. Si se deja vacío (`''`), no se guarda nada.
- Si cambias el código en Apps Script: Implementar > Administrar implementaciones > Editar > Versión nueva. Así el enlace no cambia.
- Solo se guardan los pedidos de quienes marcan la casilla de aceptación.
