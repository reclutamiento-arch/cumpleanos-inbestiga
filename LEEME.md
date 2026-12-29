# Cómo publicar la herramienta

## 1. Supabase (donde se guardan los datos)
1. Entra a supabase.com. Si el proyecto figura como pausado, reactívalo.
2. En **SQL Editor**, pega todo `supabase.sql` y pulsa **Run**. Si ya había datos, no los sobrescribe.
3. En **Project Settings**, copia la URL del proyecto y la clave secreta (`service_role` o `sb_secret_...`).

## 2. GitHub
Crea un repositorio **privado** y sube todo el contenido de esta carpeta, respetando `api/` y `lib/`.
(`supabase.sql` contiene nombres y cumpleaños.)

## 3. Vercel
1. **Add New > Project** y elige el repositorio (o conéctalo a tu proyecto actual en Settings > Git).
2. En **Settings > Environment Variables** crea:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SESSION_SECRET`: texto aleatorio de 32 caracteres o más
   - `EDITOR_DNIS`: los dos DNI separados por coma (márcala como Sensitive)
3. **Redeploy**. Los cambios en variables solo se aplican al volver a desplegar.

## 4. Comprobar
- `tu-direccion.vercel.app/api/data` debe mostrar la lista en texto.
- Entra con un DNI, cambia algo, recarga la página y verifica que se mantenga.
- Si falla, revisa **Vercel > Logs**: el mensaje indica qué falta.
