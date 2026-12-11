'use strict'
const menu = document.querySelector('.menu-toggle'),
  nav = document.querySelector('#primary-nav')
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav?.classList.contains('open')) {
    nav.classList.remove('open')
    menu.setAttribute('aria-expanded', 'false')
    menu.focus()
  }
})
const year = document.querySelector('#year')
if (year) year.textContent = new Date().getFullYear()
const normal = s =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
function filter (input, items, count, empty) {
  if (!input) return
  input.addEventListener('input', () => {
    let total = 0
    const q = normal(input.value.trim())
    items.forEach(el => {
      el.hidden = !normal(
        el.textContent + ' ' + (el.dataset.search || '')
      ).includes(q)
      if (!el.hidden) total++
    })
    count.textContent = total + ' DOCUMENTAR' + (total === 1 ? 'Y' : 'IES')
    empty.hidden = total > 0
  })
}
filter(
  document.querySelector('#film-search'),
  [...document.querySelectorAll('.searchable-films .film')],
  document.querySelector('#film-count'),
  document.querySelector('#film-empty')
)
const notes = [...document.querySelectorAll('.note')]
filter(
  document.querySelector('#notes-search'),
  notes,
  document.querySelector('#notes-count'),
  document.querySelector('#notes-empty')
)
document.querySelector('#notes-sort')?.addEventListener('change', e => {
  const sorted = [...notes].sort((a, b) =>
    e.target.value === 'title'
      ? a.dataset.title.localeCompare(b.dataset.title)
      : e.target.value === 'oldest'
      ? +b.dataset.order - +a.dataset.order
      : +a.dataset.order - +b.dataset.order
  )
  sorted.forEach(n => document.querySelector('#notes-list').append(n))
})
document
  .querySelector('#collapse-notes')
  ?.addEventListener('click', () =>
    notes.forEach(n => (n.querySelector('.sources').open = false))
  )
function openHash () {
  let id
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  const n = document.getElementById(id)
  if (n?.classList.contains('note')) {
    const search = document.querySelector('#notes-search')
    search.value = ''
    search.dispatchEvent(new Event('input'))
    n.querySelector('.sources').open = true
    requestAnimationFrame(() => n.scrollIntoView({ block: 'start' }))
  }
}
window.addEventListener('hashchange', openHash)
openHash()
let toastTimer
function toast (msg) {
  const el = document.querySelector('#toast')
  el.textContent = msg
  el.classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('visible'), 3500)
}
document.querySelectorAll('.copy-notes').forEach(btn =>
  btn.addEventListener('click', async () => {
    const url = new URL(location.href)
    url.hash = btn.dataset.id
    url.search = ''
    try {
      await navigator.clipboard.writeText(url.href)
      toast('Notes link copied.')
    } catch {
      window.prompt('Copy this notes link:', url.href)
    }
  })
)
const form = document.querySelector('#contact-form')
if (form) {
  const topic = new URLSearchParams(location.search).get('topic')
  const topicField = form.elements.namedItem('topic')
  if (topic && topicField && [...topicField.options].some(o => o.value === topic))
    topicField.value = topic
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (!form.reportValidity()) return
    const status = document.querySelector('#form-status'),
      btn = form.querySelector('[type=submit]')
    btn.disabled = true
    btn.textContent = 'Sending…'
    status.textContent = ''
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        signal: AbortSignal.timeout(20000)
      })
      const data = await res.json()
      if (!res.ok || data.success !== true) throw Error('Submission failed')
      status.textContent = 'Message sent. Thanks for reaching out!'
      form.reset()
    } catch {
      status.textContent =
        'Your message could not be sent. Please try again, or contact us through Instagram or Discord. Your message is still here.'
    } finally {
      btn.disabled = false
      btn.textContent = 'Send message ↗'
    }
  })
}
// Keep existing analytics on the user's production domain only.
if (['attackcancel.com', 'www.attackcancel.com'].includes(location.hostname)) {
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', 'G-QV8YH77MZV')
  const analytics = document.createElement('script')
  analytics.async = true
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=G-QV8YH77MZV'
  document.head.append(analytics)
}
