// Year in footer
document.getElementById('year').textContent = new Date().getFullYear()

// ENTRY logic
const entry = document.getElementById('entry')
const page = document.getElementById('page')
const enterBtn = document.getElementById('enterBtn')

function openSite() {
  // animate entry out, then show page
  entry.style.opacity = '0'
  entry.style.transform = 'scale(.995)'
  entry.style.transition = 'opacity .28s ease, transform .28s ease'
  setTimeout(() => {
    entry.style.display = 'none'
    page.classList.remove('hidden')
    // small delay for initial reveal
    requestAnimationFrame(() => {
      document
        .querySelectorAll('.section')
        .forEach((s) => s.classList.add('visible'))
    })
    // reveal initial elements
    setTimeout(() => {
      document.querySelectorAll('.tl-item').forEach((el, i) => {
        setTimeout(() => el.classList.add('inview'), i * 80)
      })
    }, 380)
  }, 300)
}
enterBtn.addEventListener('click', openSite)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') openSite()
})

// Smooth nav
document.querySelectorAll('.nav-link').forEach((a) => {
  a.addEventListener('click', (ev) => {
    ev.preventDefault()
    const target = document.querySelector(a.getAttribute('href'))
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
})

// PDF modal
const pdfModal = document.getElementById('pdfModal')
const pdfFrame = document.getElementById('pdfFrame')
const pdfClose = document.getElementById('pdfClose')
if (document.getElementById('openMainPdf')) {
  document.getElementById('openMainPdf').addEventListener('click', () => {
    pdfFrame.src = 'docs/main.pdf'
    pdfModal.setAttribute('aria-hidden', 'false')
  })
}
document.querySelectorAll('.viewPdf').forEach((btn) => {
  btn.addEventListener('click', () => {
    const src = btn.dataset.pdf
    pdfFrame.src = src
    pdfModal.setAttribute('aria-hidden', 'false')
  })
})
if (pdfClose) {
  pdfClose.addEventListener('click', () => {
    pdfModal.setAttribute('aria-hidden', 'true')
    pdfFrame.src = ''
  })
  pdfModal.addEventListener('click', (e) => {
    if (e.target === pdfModal) {
      pdfClose.click()
    }
  })
}

// Intersection reveal for elements (nice stagger)
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('inview')
        obs.unobserve(e.target)
      }
    })
  },
  { threshold: 0.12 }
)
document
  .querySelectorAll('.card, .pub-card, .review-card, .photo-card, .tl-item')
  .forEach((el) => revealObserver.observe(el))

// Parallax-ish small move on scroll for hero background shapes
const hero = document.getElementById('hero')
window.addEventListener('scroll', () => {
  const sc = window.scrollY
  if (hero) hero.style.transform = `translateY(${sc * -0.03}px)`
})

// TIMELINE horizontal buttons + wheel
const tlTrack = document.getElementById('timelineTrack')
const tlPrev = document.querySelector('.tl-btn.prev')
const tlNext = document.querySelector('.tl-btn.next')

if (tlPrev && tlNext && tlTrack) {
  const step = 360
  tlPrev.addEventListener('click', () => {
    tlTrack.scrollBy({ left: -step, behavior: 'smooth' })
  })
  tlNext.addEventListener('click', () => {
    tlTrack.scrollBy({ left: step, behavior: 'smooth' })
  })

  // keyboard support
  tlTrack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')
      tlTrack.scrollBy({ left: -step, behavior: 'smooth' })
    if (e.key === 'ArrowRight')
      tlTrack.scrollBy({ left: step, behavior: 'smooth' })
  })

  // wheel to scroll horizontally
  tlTrack.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault()
        tlTrack.scrollLeft += e.deltaY
      }
    },
    { passive: false }
  )
}

// GALLERY slider (buttons + swipe + wheel)
const galleryTrack = document.getElementById('galleryTrack')
const gPrev = document.querySelector('.g-btn.prev')
const gNext = document.querySelector('.g-btn.next')

let gIndex = 0
function updateGallery() {
  if (!galleryTrack) return
  const slide = galleryTrack.children[gIndex]
  if (!slide) return
  const offset = slide.offsetLeft
  galleryTrack.parentElement.scrollTo({ left: offset, behavior: 'smooth' })
}

if (gPrev && gNext && galleryTrack) {
  gPrev.addEventListener('click', () => {
    gIndex = Math.max(0, gIndex - 1)
    updateGallery()
  })
  gNext.addEventListener('click', () => {
    gIndex = Math.min(galleryTrack.children.length - 1, gIndex + 1)
    updateGallery()
  })

  // wheel to scroll horizontally and allow stopping anywhere
  const galleryViewport = galleryTrack.parentElement
  galleryViewport.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault()
        galleryViewport.scrollLeft += e.deltaY
      }
    },
    { passive: false }
  )

  // pointer (drag) support
  let startX = 0,
    isDown = false,
    scrollLeftStart = 0
  galleryViewport.addEventListener('pointerdown', (e) => {
    isDown = true
    startX = e.clientX
    scrollLeftStart = galleryViewport.scrollLeft
    galleryViewport.setPointerCapture(e.pointerId)
    galleryViewport.classList.add('grabbing')
  })
  galleryViewport.addEventListener('pointermove', (e) => {
    if (!isDown) return
    const dx = startX - e.clientX
    galleryViewport.scrollLeft = scrollLeftStart + dx
  })
  galleryViewport.addEventListener('pointerup', (e) => {
    isDown = false
    try {
      galleryViewport.releasePointerCapture(e.pointerId)
    } catch (err) {}
    galleryViewport.classList.remove('grabbing')
  })
  galleryViewport.addEventListener('pointercancel', () => {
    isDown = false
    galleryViewport.classList.remove('grabbing')
  })
}

// === Reviews expand/collapse ===
document.querySelectorAll('.review-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.review-card')
    if (!card) return
    card.classList.toggle('expanded')
    const expanded = card.classList.contains('expanded')
    btn.textContent = expanded ? 'Свернуть' : 'Полный текст'
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false')
  })
})

// === Reviews language switcher ===
// For each review-card: we added hidden translation containers (.review-ru and .review-kz)
// Buttons with class .lang-btn and data-lang attribute will toggle the displayed quote text.
document.querySelectorAll('.review-card').forEach((card) => {
  const ruEl = card.querySelector('.review-ru')
  const kzEl = card.querySelector('.review-kz')
  const quoteEl = card.querySelector('.quote')
  const langBtns = card.querySelectorAll('.lang-btn')

  // initial: detect language of original quote — keep as-is (don't overwrite)
  // but if user clicks a language button -> swap with translation from hidden containers

  langBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation() // don't trigger card click
      const lang = btn.dataset.lang
      // activate button visuals
      langBtns.forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')

      // animate fade
      quoteEl.style.transition = 'opacity .18s ease'
      quoteEl.style.opacity = '0'
      setTimeout(() => {
        if (lang === 'ru' && ruEl) {
          quoteEl.textContent = ruEl.textContent.trim()
        } else if (lang === 'kz' && kzEl) {
          quoteEl.textContent = kzEl.textContent.trim()
        }
        quoteEl.style.opacity = '1'
      }, 180)
    })
  })
})

// small UI niceties: focus outline only keyboard
;(function () {
  const body = document.body
  function handleFirstTab(e) {
    if (e.key === 'Tab') {
      body.classList.add('user-is-tabbing')
      window.removeEventListener('keydown', handleFirstTab)
    }
  }
  window.addEventListener('keydown', handleFirstTab)
})()

// Resize observer: adjust gallery position on resize
window.addEventListener('resize', () => {
  if (typeof updateGallery === 'function') updateGallery()
})

// initial reveal of some elements after page open (kept but moved earlier)
setTimeout(() => {
  document.querySelectorAll('.tl-item').forEach((el, i) => {
    setTimeout(() => el.classList.add('inview'), i * 80)
  })
}, 400)

/* ========================= */
/* REVIEW FULLSCREEN HANDLER */
/* ========================= */

const reviewModalFS = document.getElementById('reviewModalFullscreen')
const reviewModalClose = document.getElementById('reviewModalClose')
const reviewModalQuote = document.getElementById('reviewModalQuote')
const modalLangBtns = document.querySelectorAll('.modal-lang-btn')
let activeReviewCard = null

// open modal when clicking on review card (but not when clicking lang buttons inside)
document.querySelectorAll('.review-card').forEach((card) => {
  card.addEventListener('click', (e) => {
    // if click was on a language button or on the "Полный текст" button, ignore here
    const clickOnLangBtn = e.target.closest('.lang-btn')
    const clickOnToggle = e.target.closest('.review-toggle')
    if (clickOnLangBtn || clickOnToggle) return

    activeReviewCard = card
    // default show ru text if exists, otherwise show current quote text
    const ruEl = card.querySelector('.review-ru')
    const kzEl = card.querySelector('.review-kz')
    const currentText = card.querySelector('.quote').textContent.trim()

    // Prefer the currently displayed text (in case user switched it), but fallback to ruEl
    reviewModalQuote.textContent =
      currentText || (ruEl ? ruEl.textContent.trim() : '')

    // show modal
    reviewModalFS.setAttribute('aria-hidden', 'false')

    // set default active modal lang button based on which translation matches text, else ru
    modalLangBtns.forEach((b) => b.classList.remove('active'))
    modalLangBtns[0].classList.add('active')
  })
})

// close modal handlers
if (reviewModalClose) {
  reviewModalClose.addEventListener('click', () => {
    reviewModalFS.setAttribute('aria-hidden', 'true')
    activeReviewCard = null
  })
}
reviewModalFS.addEventListener('click', (e) => {
  if (e.target === reviewModalFS) {
    reviewModalFS.setAttribute('aria-hidden', 'true')
    activeReviewCard = null
  }
})

// modal language buttons
modalLangBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!activeReviewCard) return
    modalLangBtns.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    const lang = btn.dataset.lang
    const ruEl = activeReviewCard.querySelector('.review-ru')
    const kzEl = activeReviewCard.querySelector('.review-kz')
    if (lang === 'ru' && ruEl) {
      reviewModalQuote.textContent = ruEl.textContent.trim()
    } else if (lang === 'kz' && kzEl) {
      reviewModalQuote.textContent = kzEl.textContent.trim()
    }
  })
})

/* ============== IMAGE MODAL for gallery & bio ============== */
const imageModal = document.getElementById('imageModal')
const modalImage = document.getElementById('modalImage')
const imageModalClose = document.getElementById('imageModalClose')

// обработчик для всех картинок галереи и таймлайна
document.querySelectorAll('#gallery img, #bio img').forEach((img) => {
  img.style.cursor = 'zoom-in'
  img.addEventListener('click', () => {
    modalImage.src = img.src
    imageModal.setAttribute('aria-hidden', 'false')
  })
})

// закрытие по кнопке
if (imageModalClose) {
  imageModalClose.addEventListener('click', () => {
    imageModal.setAttribute('aria-hidden', 'true')
    modalImage.src = ''
  })
}
// закрытие по клику вне картинки
if (imageModal) {
  imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) {
      imageModal.setAttribute('aria-hidden', 'true')
      modalImage.src = ''
    }
  })
}
