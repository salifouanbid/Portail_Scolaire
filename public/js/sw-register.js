// Enregistre le cache des ressources statiques. Les API et données de compte ne sont jamais stockées.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Le site reste pleinement utilisable si le navigateur bloque les service workers.
    });
  }, { once: true });
}
