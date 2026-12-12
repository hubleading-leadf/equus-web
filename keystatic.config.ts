import { config, fields, collection, singleton } from '@keystatic/core';

// Panel de administración: /keystatic
// En local guarda los cambios en los archivos del proyecto.
// En producción (cuando se conecte GitHub) cada cambio se guarda en el repositorio
// y Cloudflare vuelve a publicar la web automáticamente.
const storage =
  import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO
    ? ({ kind: 'github', repo: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO } as const)
    : ({ kind: 'local' } as const);

const LANGS = [
  ['es', 'Español'], ['de', 'Deutsch'], ['zh', '中文 (chino)'], ['ar', 'العربية (árabe)'],
] as const;
/** Adds a "Traducciones" block with one sub-form per language. Empty = English is shown. */
const translations = (make: () => Record<string, any>) =>
  fields.object(
    Object.fromEntries(LANGS.map(([code, name]) => [code, fields.object(make(), { label: name })])),
    { label: 'Traducciones (si se deja vacío se muestra el inglés)' },
  );
const featureRows = (label: string) =>
  fields.array(
    fields.object({ feature: fields.text({ label: 'Elemento' }), details: fields.text({ label: 'Detalle' }) }),
    { label, itemLabel: (p) => p.fields.feature.value },
  );

const img = (label: string, dir: string) =>
  fields.image({ label, directory: `public/images/${dir}`, publicPath: `/images/${dir}/` });

export default config({
  storage,
  ui: {
    brand: { name: 'Equus Royal Collection' },
    navigation: {
      Catálogo: ['properties', 'destinations'],
      Equipo: ['team'],
      Blog: ['posts'],
      Web: ['reels', 'settings', 'faq'],
    },
  },
  collections: {
    properties: collection({
      label: 'Propiedades, barcos e inversiones',
      slugField: 'title',
      path: 'src/content/properties/*',
      format: { data: 'yaml' },
      columns: ['category', 'status', 'price'],
      schema: {
        title: fields.slug({ name: { label: 'Nombre' } }),
        published: fields.checkbox({ label: 'Publicado', defaultValue: true }),
        featured: fields.checkbox({ label: 'Destacado en la portada', defaultValue: false }),
        order: fields.integer({ label: 'Orden (menor = primero)', defaultValue: 10 }),
        category: fields.select({
          label: 'Categoría',
          options: [
            { label: 'Propiedad', value: 'property' },
            { label: 'Barco / Yate', value: 'yacht' },
            { label: 'Inversión', value: 'investment' },
          ],
          defaultValue: 'property',
        }),
        status: fields.select({
          label: 'Estado',
          options: [
            { label: 'En venta (For Sale)', value: 'for-sale' },
            { label: 'En alquiler (For Rent)', value: 'for-rent' },
            { label: 'Vendido (Sold)', value: 'sold' },
            { label: 'Inversión (Investment)', value: 'investment' },
          ],
          defaultValue: 'for-sale',
        }),
        propertyType: fields.select({
          label: 'Tipo',
          options: [
            'Single Family Estate', 'Penthouse', 'Waterfront Estate', 'Luxury Estate', 'Modern Villa',
            'Coastal Estate', 'Luxury Apartment', 'Loft', 'Contemporary Home', 'Condominium',
            'Motor Yacht', 'Sailing Yacht', 'Catamaran', 'Other',
          ].map((v) => ({ label: v, value: v })),
          defaultValue: 'Modern Villa',
        }),
        destination: fields.relationship({ label: 'Zona / destino', collection: 'destinations' }),
        address: fields.text({ label: 'Dirección / ubicación' }),
        price: fields.integer({ label: 'Precio (solo número, vacío = "Precio a consultar")' }),
        currency: fields.select({
          label: 'Moneda',
          options: [
            { label: '€ EUR', value: 'EUR' },
            { label: '$ USD', value: 'USD' },
            { label: 'AED', value: 'AED' },
          ],
          defaultValue: 'EUR',
        }),
        pricePeriod: fields.text({ label: 'Periodo del precio (ej. "/ mes" para alquiler)' }),
        bedrooms: fields.integer({ label: 'Dormitorios / camarotes' }),
        bathrooms: fields.integer({ label: 'Baños' }),
        size: fields.text({ label: 'Superficie / eslora (ej. "1,780 sqft", "32 m")' }),
        specs: fields.array(
          fields.object({
            label: fields.text({ label: 'Dato' }),
            value: fields.text({ label: 'Valor' }),
          }),
          { label: 'Ficha técnica (Built In, Floors, Garage…)', itemLabel: (p) => `${p.fields.label.value}: ${p.fields.value.value}` },
        ),
        cover: img('Foto principal', 'properties'),
        gallery: fields.array(img('Foto', 'properties'), { label: 'Galería' }),
        video: fields.text({ label: 'Vídeo (ruta en /video/… o URL .mp4)' }),
        floorPlan: img('Plano', 'properties'),
        summary: fields.text({ label: 'Resumen corto (tarjetas)', multiline: true }),
        description: fields.text({ label: 'Descripción ("About This Property")', multiline: true }),
        highlights: fields.array(fields.text({ label: 'Punto' }), { label: 'Puntos destacados', itemLabel: (p) => p.value }),
        interiorFeatures: fields.array(
          fields.object({ feature: fields.text({ label: 'Elemento' }), details: fields.text({ label: 'Detalle' }) }),
          { label: 'Interior', itemLabel: (p) => p.fields.feature.value },
        ),
        exteriorFeatures: fields.array(
          fields.object({ feature: fields.text({ label: 'Elemento' }), details: fields.text({ label: 'Detalle' }) }),
          { label: 'Exterior', itemLabel: (p) => p.fields.feature.value },
        ),
        additionalInfo: fields.text({ label: 'Información adicional', multiline: true }),
        mapQuery: fields.text({ label: 'Mapa: dirección para Google Maps (opcional)' }),
        i18n: translations(() => ({
          title: fields.text({ label: 'Nombre' }),
          address: fields.text({ label: 'Dirección / ubicación' }),
          pricePeriod: fields.text({ label: 'Periodo del precio' }),
          summary: fields.text({ label: 'Resumen corto', multiline: true }),
          description: fields.text({ label: 'Descripción', multiline: true }),
          highlights: fields.array(fields.text({ label: 'Punto' }), { label: 'Puntos destacados', itemLabel: (p) => p.value }),
          interiorFeatures: featureRows('Interior'),
          exteriorFeatures: featureRows('Exterior'),
          additionalInfo: fields.text({ label: 'Información adicional', multiline: true }),
        })),
      },
    }),
    destinations: collection({
      label: 'Destinos de inversión',
      slugField: 'name',
      path: 'src/content/destinations/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Nombre' } }),
        order: fields.integer({ label: 'Orden', defaultValue: 10 }),
        tagline: fields.text({ label: 'Frase corta' }),
        image: img('Imagen', 'destinations'),
        i18n: translations(() => ({ name: fields.text({ label: 'Nombre' }), tagline: fields.text({ label: 'Frase corta' }) })),
      },
    }),
    team: collection({
      label: 'Agentes',
      slugField: 'name',
      path: 'src/content/team/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Nombre' } }),
        order: fields.integer({ label: 'Orden', defaultValue: 10 }),
        badge: fields.text({ label: 'Etiqueta (ej. Founder & CEO)' }),
        role: fields.text({ label: 'Cargo' }),
        photo: img('Foto', 'team'),
        visible: fields.checkbox({ label: 'Mostrar en la web', defaultValue: true }),
        i18n: translations(() => ({ badge: fields.text({ label: 'Etiqueta' }), role: fields.text({ label: 'Cargo' }) })),
      },
    }),
    posts: collection({
      label: 'Artículos del blog',
      slugField: 'title',
      path: 'src/content/posts/*',
      format: { contentField: 'body' },
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        date: fields.date({ label: 'Fecha' }),
        excerpt: fields.text({ label: 'Resumen', multiline: true }),
        cover: img('Imagen', 'blog'),
        body: fields.markdoc({ label: 'Texto' }),
      },
    }),
  },
  singletons: {
    reels: singleton({
      label: 'Vídeos de la portada (carrusel)',
      path: 'src/content/settings/reels',
      format: { data: 'yaml' },
      schema: {
        items: fields.array(
          fields.object({
            title: fields.text({ label: 'Título (opcional)' }),
            video: fields.file({ label: 'Vídeo (.mp4, vertical 9:16, máx. ~20 MB)', directory: 'public/video/reels', publicPath: '/video/reels/' }),
            poster: img('Imagen de portada (opcional)', 'reels'),
            link: fields.text({ label: 'Enlace al pulsar (ej. /collection/santa-ponca-house)' }),
            i18n: translations(() => ({ title: fields.text({ label: 'Título' }) })),
          }),
          { label: 'Vídeos (arrastra para cambiar el orden)', itemLabel: (p) => p.fields.title.value || 'Vídeo' },
        ),
      },
    }),
    settings: singleton({
      label: 'Datos de contacto y redes',
      path: 'src/content/settings/site',
      format: { data: 'yaml' },
      schema: {
        tagline: fields.text({ label: 'Frase del pie de página' }),
        phone: fields.text({ label: 'Teléfono (formato +34…)' }),
        email: fields.text({ label: 'Email' }),
        license: fields.text({ label: 'Texto de licencia' }),
        linkedin: fields.url({ label: 'LinkedIn' }),
        instagram: fields.url({ label: 'Instagram' }),
        tiktok: fields.url({ label: 'TikTok' }),
        whatsapp: fields.text({ label: 'WhatsApp (número, opcional)' }),
      },
    }),
    faq: singleton({
      label: 'Preguntas frecuentes',
      path: 'src/content/settings/faq',
      format: { data: 'yaml' },
      schema: {
        items: fields.array(
          fields.object({
            q: fields.text({ label: 'Pregunta (inglés)' }),
            a: fields.text({ label: 'Respuesta (inglés)', multiline: true }),
            i18n: translations(() => ({ q: fields.text({ label: 'Pregunta' }), a: fields.text({ label: 'Respuesta', multiline: true }) })),
          }),
          { label: 'Preguntas', itemLabel: (p) => p.fields.q.value },
        ),
      },
    }),
  },
});
