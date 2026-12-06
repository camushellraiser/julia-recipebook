# Julia Recipebook · By AL

Recetario premium para iPad e iPhone, HTML/CSS/JS estático y GitHub Pages. Dos modos: Escuela (módulos y documentos originales) y Personal (todos los documentos, más recetas propias editables). La búsqueda incluye contenido de los documentos.

- 45 documentos Word originales recuperados. Falta el archivo del examen práctico del módulo 1.
- Vista de lectura de textos y tablas, descarga del Word original; imágenes y formato original permanecen en el archivo Word.
- Recetas, fotografías comprimidas y adjuntos personales guardados mediante IndexedDB **en el dispositivo**. Exportación/importación de respaldo JSON. Sin sincronización automática, cuentas ni servicios de pago.
- Para habilitar Pages: Settings → Pages → Deploy from a branch → main → root.
- La carpeta legacy contiene las referencias de la interfaz anterior.

## Atelier
Dark / light / system theme, ingredient scaling, mold ratios, multiple timers,
journal, collections, shopping checklist, conversions, print/PDF and local document
text extraction. Personal data is stored in IndexedDB and included in JSON backups.
The service worker caches the recipe library after the first online visit and
original documents after opening them online. PDF text extraction needs internet
to load PDF.js; scanned PDFs need manual transcription.

### Optional private sync (free Supabase project)
1. Create a project on the free plan and run `sync-setup.sql` in its SQL editor.
2. Create Julia's user in Authentication; disable open registration if not needed.
3. In Atelier → Sincronización, enter the project URL, public publishable/anon key,
   and account credentials on both devices. Never use a service-role key.
4. Sync uses authenticated per-user RLS and revision checks. Concurrent edits
   surface a conflict; download both backups before combining. The snapshot limit
   is 15 MB; larger local data remains safe and exportable on the device.
