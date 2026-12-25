(() => {
  if (window.top !== window || location.origin !== 'https://littlejoyarcade.site') return
  const config = document.currentScript?.dataset
  if (!config?.endpoint || !config?.key) return
  let lastRoute = ''
  const record = () => {
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1') return
    if (document.visibilityState !== 'visible') return
    const path = location.pathname
    const hashRoute = location.hash.split('?')[0]
    let area
    let route
    if (/^\/blog(?:\/[a-z0-9-]+)?\/$/.test(path)) {
      area = 'devlog'
      route = path
    } else if (/^\/discover(?:\/[a-z0-9-]+)?\/$/.test(path)) {
      area = path === '/discover/' || path === '/discover/start-here/' ? 'arcade' : 'game'
      route = path
    } else if (path === '/' || path === '/index.html') {
      route = hashRoute || '#/'
      if (route === '#/' || route === '#/games') area = 'arcade'
      else if (/^#\/(game|play)\/[a-z0-9-]+$/.test(route)) area = 'game'
    }
    if (!area) {
      lastRoute = ''
      return
    }
    if (lastRoute === route) return
    lastRoute = route
    void fetch(config.endpoint, {
      method: 'POST', headers: { apikey: config.key, 'Content-Type': 'text/plain' },
      body: area, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    }).catch(() => { /* Analytics must never interrupt the arcade. */ })
  }
  window.addEventListener('hashchange', record)
  document.addEventListener('visibilitychange', record)
  record()
})()
