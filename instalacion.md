# Envío automático del presupuesto por correo (PDF adjunto)

Al pulsar **Correo → Enviar PDF al cliente**, la web genera el PDF, lo manda a un script de Google
(Apps Script) y este envía:

1. Al **cliente**: correo con el PDF adjunto (responde a la empresa).
2. A la **empresa que emite**: aviso "✅ Presupuesto Nº X enviado a …" con copia del PDF.

En pantalla el usuario ve confirmación inmediata y queda fijo "Último envío: Nº … → correo · fecha".

Los correos salen desde la cuenta de Google que despliega el script. Recomendado: usar
**servimotomolina@gmail.com**.

## Instalación (10 minutos, una sola vez)

1. Entra a https://script.google.com con la cuenta que enviará los correos → **Nuevo proyecto**.
2. Borra el contenido y pega todo `Code.gs`. Guarda.
3. **Configuración del proyecto (⚙️) → Propiedades del script → Agregar propiedad**:
   - Propiedad: `TOKEN`
   - Valor: una clave larga y aleatoria (ej. 30 caracteres). Cópiala.
4. En el editor elige la función `autorizar` y pulsa **Ejecutar**. Acepta los permisos (envío de correo).
5. **Implementar → Nueva implementación → Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
   - Implementar y copia la **URL que termina en `/exec`**.
6. En `index.html`, busca `EMAIL_CONFIG` y completa:
   ```js
   const EMAIL_CONFIG = {
       endpoint: 'https://script.google.com/macros/s/XXXX/exec',
       token: 'la-misma-clave-del-paso-3'
   };
   ```
7. Sube `index.html` y `css/estilos.css` a tu hosting (GitHub Pages) y prueba enviándote un presupuesto a ti.

Comprobación rápida: abrir la URL `/exec` en el navegador debe mostrar `{"ok":true,"servicio":"presupuestos-envio"}`.

## Si cambias Code.gs más adelante (o actualizas a la v2 con correos con diseño)
1. Pega el nuevo `Code.gs` en el editor y guarda (la propiedad `TOKEN` se conserva).
2. **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva versión → Implementar.**
La URL `/exec` no cambia, así que no tocas nada en `index.html`. Si olvidas este paso, el correo seguirá saliendo con el diseño antiguo.

## Límites y seguridad
- El `token` queda visible en el código de la web (es un sitio estático). Frena el uso casual, no a un atacante decidido.
  Por eso el script limita a **40 envíos/día** (`LIMITE_DIARIO`), valida el correo y usa plantilla fija.
- Gmail gratuito permite ~100 destinatarios/día; cada envío usa 2 (cliente + aviso).
- Si algo falla, la web muestra el error y **no consume el número de presupuesto**.
- Si `EMAIL_CONFIG.endpoint` está vacío, el botón vuelve al modo anterior (abre tu correo sin adjunto).