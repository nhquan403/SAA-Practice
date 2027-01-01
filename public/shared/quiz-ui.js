// Presentation layer shared by every quiz page: the question navigator, the
// progress line and the foldable description. It only reads quiz state (the
// page's own `correct` / `incorrect` sets and the form inputs) and never
// changes it, so grading and saved progress stay entirely in the page script.
(function () {
  const STATE_LABEL = { answered: 'đã chọn', correct: 'đúng', wrong: 'sai', '': 'chưa làm' }

  function el(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined) node.textContent = text
    return node
  }

  function foldDescription() {
    const blurb = document.getElementById('quiz-description')
    blurb.classList.add('is-folded')
    if (blurb.scrollHeight <= blurb.clientHeight + 4) {
      blurb.classList.remove('is-folded')
      return
    }
    const toggle = el('button', 'blurb-toggle', 'Xem thêm')
    toggle.type = 'button'
    toggle.setAttribute('aria-controls', blurb.id)
    toggle.setAttribute('aria-expanded', 'false')
    toggle.addEventListener('click', () => {
      const folded = blurb.classList.toggle('is-folded')
      toggle.textContent = folded ? 'Xem thêm' : 'Thu gọn'
      toggle.setAttribute('aria-expanded', String(!folded))
    })
    // Tabbing to a link inside the folded text would scroll it out of sight.
    blurb.addEventListener('focusin', () => {
      if (blurb.classList.contains('is-folded')) toggle.click()
    })
    blurb.after(toggle)
  }

  function buildNavigator() {
    const forms = Array.from(document.querySelectorAll('.single-question-container'))
    if (forms.length === 0) return

    const nav = el('nav', 'qnav')
    nav.id = 'qnav'
    nav.setAttribute('popover', 'auto')
    nav.setAttribute('aria-label', 'Danh sách câu hỏi')
    const head = el('div', 'qnav-head')
    const count = el('span', 'qnav-count')
    head.append(el('h2', '', 'Danh sách câu'), count)
    const grid = el('ol', 'qnav-grid')
    nav.append(head, grid)

    const buttons = forms.map((form, i) => {
      const btn = el('button', '', String(i + 1))
      btn.type = 'button'
      btn.addEventListener('click', () => {
        if (nav.matches(':popover-open')) nav.hidePopover()
        form.scrollIntoView({ block: 'start', behavior: 'instant' })
      })
      const item = el('li')
      item.append(btn)
      grid.append(item)
      return btn
    })

    const bar = document.getElementById('score-stats-container')
    const open = el('button', 'qnav-open-btn')
    open.type = 'button'
    open.setAttribute('popovertarget', nav.id)
    const openIcon = el('span', 'icon icon-grid')
    openIcon.setAttribute('aria-hidden', 'true')
    open.append(openIcon, 'Câu hỏi')
    const track = el('div', 'progress-track')
    const fill = el('div', 'progress-fill')
    track.append(fill)
    bar.append(open, track)
    document.body.append(nav)
    document.body.classList.add('has-qnav')

    function refresh() {
      let answered = 0
      forms.forEach((form, i) => {
        const id = form.dataset.questionId
        const chosen = form.querySelector('input:checked') !== null
        if (chosen) answered++
        const state = correct.has(id) ? 'correct' : incorrect.has(id) ? 'wrong' : chosen ? 'answered' : ''
        buttons[i].dataset.state = state
        buttons[i].setAttribute('aria-label', `Câu ${i + 1}, ${STATE_LABEL[state]}`)
      })
      count.textContent = `${answered}/${forms.length}`
      fill.style.setProperty('--progress', answered / forms.length)
    }

    // The page's own handlers run first; read the state once they are done.
    for (const type of ['change', 'click', 'submit']) {
      document.addEventListener(type, () => setTimeout(refresh, 0))
    }
    refresh()

    const markCurrent = (form) => {
      buttons.forEach((btn, i) => {
        if (forms[i] === form) btn.setAttribute('aria-current', 'true')
        else btn.removeAttribute('aria-current')
      })
      // Keep the marker visible in the side panel without moving the page.
      const btn = buttons[forms.indexOf(form)]
      const top = btn.offsetTop - nav.clientHeight / 2
      if (nav.scrollHeight > nav.clientHeight) nav.scrollTop = top
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && markCurrent(e.target)),
      { rootMargin: '-20% 0px -79% 0px' },
    )
    forms.forEach((form) => observer.observe(form))
  }

  // Runs after the page's <body onload="main()">, which renders the questions.
  window.addEventListener('load', () => {
    foldDescription()
    buildNavigator()
  })
})()
