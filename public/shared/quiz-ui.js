// Presentation layer shared by every quiz page: one question at a time, the
// action dock, the question list and the reward effects. It reads the page's own
// state (`correct`, `incorrect`, `examMode`, the form inputs) and acts only
// through the page's existing controls, so grading and saved answers stay
// entirely in the page script.
(function () {
  const STATE_LABEL = { answered: 'đã chọn', correct: 'đúng', wrong: 'sai', '': 'chưa làm' }
  const VIEW_KEY = 'practice-quiz-view'
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  const byId = (id) => document.getElementById(id)

  function el(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined) node.textContent = text
    if (tag === 'button') node.type = 'button'
    return node
  }

  function iconButton(className, icon, label) {
    const btn = el('button', className)
    const glyph = el('span', `icon icon-${icon}`)
    glyph.setAttribute('aria-hidden', 'true')
    btn.append(glyph)
    btn.title = label
    btn.setAttribute('aria-label', label)
    return btn
  }

  const store = {
    get(key) {
      try {
        return JSON.parse(localStorage.getItem(key))
      } catch {
        return null
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Storage full or blocked: the view just isn't remembered.
      }
    },
  }

  // Paper confetti in the course colors, drawn on a canvas that removes itself.
  function confetti(amount, originY) {
    if (reduceMotion.matches || document.documentElement.dataset.design === 'simple') return
    const canvas = el('canvas', 'confetti')
    const ratio = Math.min(devicePixelRatio || 1, 2)
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    document.body.append(canvas)
    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    const colors = ['#ff9838', '#6ea1ff', '#2fd6a3', '#ff90c2', '#ffd02e', '#17131f']
    const bits = Array.from({ length: amount }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2
      const speed = 9 + Math.random() * 13
      return {
        x: innerWidth / 2 + (Math.random() - 0.5) * 160,
        y: originY,
        vx: Math.cos(angle) * speed * 1.3,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 9,
        turn: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.35,
        round: i % 3 === 0,
        color: colors[i % colors.length],
      }
    })
    const started = performance.now()
    const LIFE = 1700
    let last = started
    requestAnimationFrame(function frame(now) {
      const age = now - started
      const step = Math.min((now - last) / 16.7, 3)
      last = now
      if (age > LIFE) return canvas.remove()
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      ctx.globalAlpha = Math.min(1, (LIFE - age) / 500)
      for (const b of bits) {
        b.vy += 0.5 * step
        b.vx *= 0.985 ** step
        b.x += b.vx * step
        b.y += b.vy * step
        b.turn += b.spin * step
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.turn)
        ctx.fillStyle = b.color
        ctx.beginPath()
        if (b.round) ctx.arc(0, 0, b.size / 2, 0, Math.PI * 2)
        else ctx.rect(-b.size / 2, -b.size / 4, b.size, b.size / 2)
        ctx.fill()
        ctx.restore()
      }
      requestAnimationFrame(frame)
    })
  }

  function build() {
    const forms = Array.from(document.querySelectorAll('.single-question-container'))
    if (forms.length === 0) return
    const total = forms.length
    const body = document.body
    const meta = byId('quiz-meta-container')
    const bar = byId('score-stats-container')
    const idOf = (i) => forms[i].dataset.questionId
    const picked = (i) => Array.from(forms[i].querySelectorAll('input:checked'), (x) => x.value).join()
    const isGraded = (i) => correct.has(idOf(i)) || incorrect.has(idOf(i))
    const isSubmitted = () => body.classList.contains('exam-submitted')

    // Selection each question was last graded with; a different one means the
    // reader changed the answer and may check again.
    const gradedPick = new Map()
    forms.forEach((_, i) => isGraded(i) && gradedPick.set(i, picked(i)))

    let current = 0
    let streak = 0
    let focusView = store.get(VIEW_KEY) !== 'list'

    // ── Heading: the question number is the headline ──
    const headline = el('p', 'question-headline')
    const headNumber = el('strong', '', '1')
    headline.append('Câu ', headNumber, el('span', '', `/${total}`))
    meta.append(headline)

    const blurb = byId('quiz-description')
    if (blurb.textContent.trim()) {
      blurb.hidden = true
      const about = el('button', 'about-toggle', 'Về đề này')
      about.setAttribute('aria-expanded', 'false')
      about.setAttribute('aria-controls', blurb.id)
      about.addEventListener('click', () => {
        blurb.hidden = !blurb.hidden
        about.setAttribute('aria-expanded', String(!blurb.hidden))
      })
      byId('quiz-title').after(about)
      meta.append(blurb)
    }

    // ── Bar: one segment per question, plus the list button ──
    const track = el('div', 'segments')
    track.setAttribute('aria-hidden', 'true')
    const segments = forms.map(() => track.appendChild(el('i')))
    bar.prepend(track)

    const nav = el('nav', 'qnav')
    nav.id = 'qnav'
    nav.setAttribute('popover', 'auto')
    nav.setAttribute('aria-label', 'Danh sách câu hỏi')
    const navHead = el('div', 'qnav-head')
    const navCount = el('span', 'qnav-count')
    navHead.append(el('h2', '', 'Danh sách câu'), navCount)
    const grid = el('ol', 'qnav-grid')
    const viewToggle = el('button', 'qnav-view')
    const navScore = el('p', 'qnav-score')
    nav.append(navHead, navScore, grid, viewToggle)
    const numbers = forms.map((_, i) => {
      const btn = el('button', '', String(i + 1))
      btn.addEventListener('click', () => {
        nav.hidePopover()
        go(i)
      })
      const item = el('li')
      item.append(btn)
      grid.append(item)
      return btn
    })
    const openNav = iconButton('qnav-open-btn', 'grid', 'Danh sách câu hỏi')
    openNav.append(el('span', '', 'Câu hỏi'))
    openNav.setAttribute('popovertarget', nav.id)
    bar.append(openNav)
    body.append(nav)

    // ── Dock ──
    const dock = el('div', 'dock')
    const prevBtn = iconButton('dock-step', 'left', 'Câu trước (phím ←)')
    const nextBtn = iconButton('dock-step', 'right', 'Câu sau (phím →)')
    // Phones have no room for the headline, bar and mode switch above the
    // question: this opens the list sheet, which holds all of them.
    const place = el('button', 'dock-place')
    place.setAttribute('popovertarget', nav.id)
    const translate = iconButton('dock-step dock-translate', 'translate', 'Dịch câu này')
    translate.addEventListener('click', () => forms[current].querySelector('.question-vi-btn').click())
    const status = el('p', 'dock-status')
    status.setAttribute('role', 'status')
    const statusMain = el('strong')
    const statusSub = el('span')
    status.append(statusMain, statusSub)
    const why = el('button', 'dock-why', 'Giải thích')
    const primary = el('button', 'dock-primary')
    dock.append(prevBtn, place, nextBtn, translate, status, why, primary)
    body.append(dock)

    const small = window.matchMedia('(max-width: 760px), (max-height: 500px)')
    const modes = byId('mode-toggle-container')
    const placeModes = () => (small.matches ? navScore.after(modes) : meta.after(modes))
    small.addEventListener('change', placeModes)
    placeModes()
    modes.addEventListener('click', () => nav.matches(':popover-open') && nav.hidePopover())

    function firstBlank() {
      return forms.findIndex((_, i) => !picked(i))
    }

    // What the big button does now; the label always names the action.
    function primaryAction() {
      const last = current === total - 1
      if (examMode && !isSubmitted()) {
        if (firstBlank() === -1) return { label: 'Nộp bài thi', run: () => byId('exam-submit-btn').click() }
        if (last) return { label: 'Tới câu còn trống', run: () => go(firstBlank()) }
        return { label: 'Câu tiếp', run: () => go(current + 1) }
      }
      const fresh = !isGraded(current) || (!examMode && gradedPick.get(current) !== picked(current))
      if (fresh) {
        const needed = forms[current].dataset.correctAnswers.split(',').length
        const none = !picked(current)
        return { label: none && needed > 1 ? `Chọn ${needed}` : 'Kiểm tra', run: check, disabled: none }
      }
      if (last) {
        return {
          label: 'Ôn kiến thức',
          run: () => byId('knowledge-summary').scrollIntoView({ behavior: reduceMotion.matches ? 'instant' : 'smooth' }),
        }
      }
      return { label: 'Câu tiếp', run: () => go(current + 1) }
    }

    function check() {
      const form = forms[current]
      form.requestSubmit()
      gradedPick.set(current, picked(current))
      const right = correct.has(idOf(current))
      streak = right ? streak + 1 : 0
      body.classList.remove('just-graded')
      void body.offsetWidth // restart the reward animation
      body.classList.add('just-graded')
      if (right) confetti(streak > 2 ? 90 : 45, innerHeight - 90)
      refresh()
    }

    function refresh() {
      let answered = 0
      forms.forEach((_, i) => {
        const chosen = picked(i) !== ''
        if (chosen) answered++
        const state = correct.has(idOf(i)) ? 'correct' : incorrect.has(idOf(i)) ? 'wrong' : chosen ? 'answered' : ''
        for (const node of [numbers[i], segments[i]]) {
          node.dataset.state = state
          node.classList.toggle('is-here', i === current)
        }
        numbers[i].setAttribute('aria-label', `Câu ${i + 1}, ${STATE_LABEL[state]}`)
        if (i === current) numbers[i].setAttribute('aria-current', 'true')
        else numbers[i].removeAttribute('aria-current')
      })
      navCount.textContent = `Đã làm ${answered}/${total}`
      navScore.textContent =
        examMode && !isSubmitted()
          ? 'Điểm hiện sau khi nộp bài'
          : `Điểm ${byId('current-score').textContent}%, đúng ${correct.size}, sai ${incorrect.size} (cần ${byId('pass-percent').textContent}%)`
      place.textContent = `${current + 1}/${total}`
      place.setAttribute('aria-label', `Câu ${current + 1} trên ${total}, mở danh sách câu`)
      const vi = forms[current].querySelector('.question-vi-btn')
      translate.hidden = !vi
      translate.setAttribute('aria-pressed', String(vi?.getAttribute('aria-pressed') === 'true'))

      const action = primaryAction()
      primary.textContent = action.label
      primary.disabled = Boolean(action.disabled)
      prevBtn.disabled = current === 0
      nextBtn.disabled = current === total - 1

      const settled = isGraded(current) && (examMode || gradedPick.get(current) === picked(current))
      const right = correct.has(idOf(current))
      dock.dataset.result = settled ? (right ? 'correct' : 'wrong') : ''
      why.hidden = !settled || !forms[current].querySelector('.explanation-btn:not(.question-vi-btn)')
      if (settled) {
        statusMain.textContent = right ? 'Chính xác!' : 'Chưa đúng'
        statusSub.textContent = right && streak > 1 ? `${streak} câu đúng liên tiếp` : ''
      } else {
        statusMain.textContent = picked(current) ? 'Đã chọn' : 'Chọn đáp án'
        statusSub.textContent = examMode ? `${answered}/${total} câu đã làm` : 'Phím A, B, C… rồi Enter'
      }
    }

    function setCurrent(i) {
      current = i
      headNumber.textContent = String(i + 1)
      forms.forEach((form, n) => form.classList.toggle('is-current', n === i))
      store.set(`${QUIZ_STATE_KEY}-at`, { order: forms.map((_, n) => idOf(n)).join(), id: idOf(i) })
    }

    function go(i) {
      if (i < 0 || i >= total) return
      body.classList.remove('just-graded', 'from-left', 'from-right')
      if (focusView) {
        void body.offsetWidth // restart the slide
        if (i !== current) body.classList.add(i > current ? 'from-right' : 'from-left')
      }
      setCurrent(i)
      refresh()
      if (focusView) window.scrollTo({ top: 0, behavior: 'instant' })
      else forms[i].scrollIntoView({ block: 'start', behavior: 'instant' })
    }

    function setView(focus) {
      focusView = focus
      body.classList.toggle('focus-view', focus)
      viewToggle.textContent = focus ? 'Xem tất cả câu trên một trang' : 'Làm từng câu một'
      store.set(VIEW_KEY, focus ? 'focus' : 'list')
    }

    viewToggle.addEventListener('click', () => {
      nav.hidePopover()
      setView(!focusView)
      go(current)
    })
    prevBtn.addEventListener('click', () => go(current - 1))
    nextBtn.addEventListener('click', () => go(current + 1))
    primary.addEventListener('click', () => primaryAction().run())
    why.addEventListener('click', () => renderExplanation(idOf(current)))

    // Q<n> links in the results and history point at a question that may be
    // hidden right now, so open it instead of following the anchor.
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#q-refnum-"]')
      const index = link ? forms.indexOf(byId(link.hash.slice(1))) : -1
      if (index === -1) return
      e.preventDefault()
      go(index)
    })

    document.addEventListener('keydown', (e) => {
      if (!focusView || e.ctrlKey || e.metaKey || e.altKey) return
      if (document.querySelector('dialog[open], .qnav:popover-open')) return
      const onOption = e.target.matches('.question-lable input')
      const onControl = e.target.closest('button, a, select, textarea, [contenteditable]')
      if (e.key === 'Enter' && !onControl) {
        // Enter inside a form would submit it even with nothing chosen.
        e.preventDefault()
        if (!primary.disabled) primary.click()
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        go(current + (e.key === 'ArrowRight' ? 1 : -1))
      } else if (/^[a-h1-8]$/i.test(e.key) && (onOption || !onControl)) {
        const n = /\d/.test(e.key) ? Number(e.key) - 1 : e.key.toLowerCase().charCodeAt(0) - 97
        const input = forms[current].querySelectorAll('.question-lable input')[n]
        if (input) input.click()
      }
    })

    // The page's own handlers run first; read the state once they are done.
    for (const type of ['change', 'click', 'submit']) {
      document.addEventListener(type, () => setTimeout(refresh, 0))
    }
    // Switching mode clears the sitting, so start over from the first question.
    let lastMode = examMode
    for (const id of ['mode-practice-btn', 'mode-exam-btn']) {
      byId(id).addEventListener('click', () => {
        if (examMode === lastMode) return
        lastMode = examMode
        gradedPick.clear()
        streak = 0
        go(0)
      })
    }
    byId('exam-submit-btn').addEventListener('click', () => {
      if (isSubmitted() && document.querySelector('#exam-results .exam-pass')) confetti(220, innerHeight * 0.55)
    })

    // In the full list, the question under the reader's eyes is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        if (focusView) return
        const seen = entries.find((e) => e.isIntersecting)
        if (seen) {
          setCurrent(forms.indexOf(seen.target))
          refresh()
        }
      },
      { rootMargin: '-20% 0px -79% 0px' },
    )
    forms.forEach((form) => observer.observe(form))

    // Reopen where the reader stopped, as long as it is still the same shuffle.
    const at = store.get(`${QUIZ_STATE_KEY}-at`)
    const same = at && at.order === forms.map((_, n) => idOf(n)).join()
    setView(focusView)
    setCurrent(same ? Math.max(0, forms.findIndex((_, n) => idOf(n) === at.id)) : 0)
    refresh()
    body.classList.add('ui-ready')
  }

  // Runs after the page's <body onload="main()">, which renders the questions.
  window.addEventListener('load', build)
})()
