// Cadenas de la interfaz en español. Mantén las claves iguales que en en.js (lo comprueba un test).
// El contenido de wiki / noticias / Tumblr no se traduce: viene de fuentes externas en inglés.
export default {
  common: {
    retry: 'Reintentar',
    loading: 'Cargando',
    home: 'Inicio',
    showMore: 'Mostrar más ({n})',
    close: 'Cerrar',
    prev: 'Anterior',
    next: 'Siguiente',
    notFound: 'Página no encontrada.',
    toTop: 'Volver arriba',
    skipHint: 'Atajo: pulsa / para buscar'
  },
  app: {
    description: 'P.E.P.P.E.R: noticias, wiki y galería del universo Marvel.',
    mainNav: 'Principal',
    brandHome: 'Inicio de P.E.P.P.E.R',
    news: 'RSS Marvel',
    wiki: 'Wiki',
    chat: 'Pepper',
    gallery: 'Tumblr',
    offline: 'Sin conexión. Los datos pueden no actualizarse.',
    notice: 'Proyecto personal sin ánimo de lucro para probar tecnologías. No oficial.',
    footer:
      'Proyecto personal sin ánimo de lucro, hecho para probar tecnologías. No es oficial ni está afiliado a Marvel, Disney, Tumblr o ComicBook.com. Contenido: Marvel Database (Fandom, CC-BY-SA), RSS y Tumblr; marcas e imágenes son de sus propietarios.'
  },
  theme: {
    auto: 'Tema: automático',
    light: 'Tema: claro',
    dark: 'Tema: oscuro',
    ironman: 'Tema: Iron Man',
    hint: '{label}. Pulsa para cambiar',
    autoShort: 'Auto',
    lightShort: 'Claro',
    darkShort: 'Oscuro',
    ironmanShort: 'Iron Man'
  },
  lang: { label: 'Idioma: {name}. Pulsa para cambiar', en: 'Inglés', es: 'Español' },
  search: {
    placeholder: 'Buscar personaje…',
    listening: 'Escuchando… di un nombre',
    label: 'Buscar en la wiki',
    recent: 'Recientes',
    clear: 'Borrar',
    micStart: 'Buscar por voz',
    micStop: 'Detener micrófono',
    voiceLang: 'Idioma de voz: {lang}. Pulsa para cambiar'
  },
  voice: {
    err: {
      notAllowed: 'Permiso de micrófono denegado.',
      serviceNotAllowed: 'El navegador no permite el reconocimiento de voz aquí.',
      noSpeech: 'No se oyó nada. Inténtalo de nuevo.',
      audioCapture: 'No se encontró micrófono.',
      network: 'Sin red para el reconocimiento de voz.',
      other: 'Error de voz.'
    }
  },
  trail: { label: 'Migas de pan', back: 'Atrás', forward: 'Adelante', newsItem: 'Noticia' },
  translate: { start: 'Traducir', original: 'Ver original', preparing: 'Preparando traductor… {n}%', working: 'Traduciendo… {n}%', error: 'No se pudo traducir. Prueba más tarde.' },
  chat: {
    hello: 'Hola, soy P.E.P.P.E.R, tu asistente de IA sobre Marvel. Pregúntame por un personaje o pídeme las noticias.',
    greet: '¡Hola! ¿Sobre qué personaje quieres saber?',
    howAreYou: 'Todos mis sistemas funcionan. ¿Y tú? Dime en qué te ayudo.',
    who: 'Soy P.E.P.P.E.R, una IA asistente. Busco personajes en la wiki, traigo noticias y te llevo a la galería.',
    help: 'Prueba con: "quién es Thor", "noticias", "galería" o "cuéntame un chiste".',
    thanks: 'De nada. Aquí estoy.',
    bye: '¡Hasta luego! Cuídate.',
    joke: '¿Por qué Hulk es buen jardinero? Porque tiene el pulgar verde.',
    unknown: 'Eso todavía no lo entiendo. Escribe "ayuda" para ver lo que sé hacer.',
    found: 'Esto es lo que tengo sobre "{q}":',
    notFound: 'No encuentro nada sobre "{q}". Prueba con el nombre en inglés.',
    news: 'Las últimas noticias:',
    gallery: 'Las fotos están en la galería:',
    fail: 'Ahora no puedo. Prueba más tarde.',
    typing: 'Pepper está escribiendo',
    placeholder: 'Escribe a Pepper…',
    send: 'Enviar',
    suggest: { who: '¿Quién eres?', spider: 'Quién es Spider-Man', news: 'Noticias', help: 'Ayuda' }
  },
  home: {
    titleA: 'Todo el universo Marvel,',
    titleB: 'en un solo lugar.',
    lead: 'Busca por texto o por voz, lee las últimas noticias y explora la galería de cada personaje.',
    tryLabel: 'Sugerencias',
    news: 'Noticias Marvel (RSS)',
    refresh: 'Actualizar',
    newsError: 'No se pudieron cargar las noticias'
  },
  news: { notFound: 'Noticia no encontrada', source: 'Leer en la fuente ↗', error: 'Error' },
  wiki: {
    notFound: 'No se encontró el artículo',
    listen: '🔊 Escuchar',
    stop: '■ Detener',
    share: 'Compartir',
    copied: '✓ Enlace copiado',
    fandom: 'Fandom ↗',
    coverAria: 'Ver portada en grande',
    sectionsNav: 'Secciones',
    summary: 'Resumen',
    summaryBadge: 'RESUMEN',
    facts: 'Ficha',
    basic: 'Datos básicos',
    article: 'Artículo',
    details: 'Historia y detalles',
    expandAll: 'Expandir todo',
    collapseAll: 'Contraer todo',
    minutes: '~{n} min',
    gallery: 'Galería',
    galleryCount: '{n} imágenes',
    links: 'Enlaces',
    contentNote: 'El texto del artículo viene de Marvel Database (en inglés).'
  },
  gallery: {
    title: 'Galería de Tumblr',
    disabledTitle: 'Galería Tumblr desactivada',
    disabledText: 'Define <code>VITE_TUMBLR_API_KEY</code> en <code>.env.local</code> y reinicia el servidor. Consulta el README.',
    disabledAlt: 'Mientras tanto, cada personaje de la wiki trae su propia galería en la ficha de detalle.',
    tagPlaceholder: 'Tag de Tumblr (ej. marvel)',
    tagLabel: 'Tag de Tumblr',
    search: 'Buscar',
    error: 'Error al cargar fotos',
    enterTag: 'Escribe un tag',
    enterTagText: 'Sin tag se muestran las fotos de tu blog (<code>VITE_TUMBLR_BLOG</code>), que no está definido.',
    noResults: 'Sin resultados',
    noResultsTag: 'No hay fotos con <b>#{tag}</b> en esta página de resultados.',
    noResultsMore: 'Hay más resultados, pero eran de otro tipo (texto, vídeo...).',
    noResultsHint: 'Comprueba el tag: Tumblr usa el texto exacto (ej. <code>spider man</code> y <code>spider-man</code> son distintos).',
    noResultsBlog: 'Este blog no tiene entradas de tipo foto públicas.',
    searchMore: 'Buscar más',
    loadMore: 'Cargar más de Tumblr',
    loadingMore: 'Cargando…',
    latest: 'Últimas'
  },
  lightbox: {
    aria: 'Visor de imágenes',
    original: 'Original ↗',
    originalTitle: 'Abrir original',
    zoom: 'Zoom',
    fit: 'Ajustar',
    image: 'Imagen {n}'
  },
  err: {
    feed: 'Prueba más tarde.',
    wikiNotFound: 'Artículo no encontrado',
    tumblr: {
      401: 'API key de Tumblr no válida (usa la OAuth Consumer Key, no el secret).',
      403: 'Ese blog no es público o no permite acceso por API.',
      404: 'Blog no encontrado. Revisa VITE_TUMBLR_BLOG (nombre del blog, sin https://).',
      429: 'Límite de peticiones de Tumblr alcanzado. Prueba en un rato.'
    }
  }
}
