function init() {
  let req
  try {
    req = indexedDB.open('lavka-v1', 1)
  } catch {
    document.querySelector('main').textContent =
      'Разрешите локальное хранение и обновите страницу.'
    return
  }
  req.onupgradeneeded = () => {
    req.result.createObjectStore('game')
    req.result.createObjectStore('records', { keyPath: 'id' })
  }
  req.onerror = () =>
    alert('Нет доступа к IndexedDB. Разрешите локальное хранение.')
  req.onsuccess = () => {
    db = req.result
    const tx = db.transaction(['game', 'records'])
    const state = tx.objectStore('game').get(1),
      rows = tx.objectStore('records').getAll()
    tx.oncomplete = () => {
      s = state.result || start()
      s.log = rows.result
      render()
    }
  }
}
// Save the snapshot and only new journal rows in the same transaction.
function change(fn, reset = false) {
  if (busy) return
  busy = true
  const view = { branch, tab, page, period }
  const { log, ...state } = s,
    old = log.length
  s = { ...structuredClone(state), log }
  function rollback(msg) {
    ;({ branch, tab, page, period } = view)
    log.length = old
    s = { ...state, log }
    busy = false
    toast(msg)
    if (dialog.open) $('#error').textContent = msg
  }
  try {
    const msg = fn(),
      tx = db.transaction(['game', 'records'], 'readwrite')
    const rows = tx.objectStore('records'),
      game = tx.objectStore('game')
    let conflict = false
    const read = game.get(1)
    read.onsuccess = () => {
      if (read.result?.version !== state.version) {
        conflict = true
        tx.abort()
        return
      }
      if (reset) rows.clear()
      for (let j = old; j < s.log.length; j++) rows.add(s.log[j])
      s.version = (state.version || 0) + 1
      const { log, ...data } = s
      game.put(data, 1)
    }
    tx.onabort = () =>
      rollback(
        conflict
          ? 'Игра изменена в другой вкладке. Обновите страницу.'
          : 'Ошибка записи. Проверьте свободное место.',
      )
    tx.oncomplete = () => {
      busy = false
      dialog.close()
      page = 0
      render()
      const auto = s.log.slice(old).filter((r) => r.t === 4).length
      const fail = s.log.slice(old).filter((r) => r.t === 5).length
      toast(
        msg +
          (auto ? ' · Автопоставок: ' + auto : '') +
          (fail ? ' · Нет денег на автозаказ: ' + fail : ''),
      )
    }
  } catch (e) {
    rollback(e.message)
  }
}
