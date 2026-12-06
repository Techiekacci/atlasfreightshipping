'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trackingPattern } from '../../lib/shipments/stages'
import { AuthAccessDialog, type AuthMode } from '../(auth)/auth-access'
import { landingMarkup } from './landing-markup'

export function Landing({ showDashboard }: { showDashboard: boolean }) {
  const router = useRouter()
  const rootRef = useRef<HTMLDivElement>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
    const setHidden = (id: string, hidden: boolean) => find(id).classList.toggle('hidden', hidden)
    const mobileMenu = find('mobileMenu')
    const mobileToggle = root.querySelector<HTMLButtonElement>('[aria-controls="mobileMenu"]')!
    let dialog: HTMLElement | undefined
    let previousFocus: HTMLElement | null
    const reviewCards = Array.from(find('reviewCards').querySelectorAll<HTMLLIElement>('.reviews-item'))
    const reviewsPrevious = find<HTMLButtonElement>('reviewsPrevious')
    const reviewsNext = find<HTMLButtonElement>('reviewsNext')
    const reviewsProgress = find('reviewsProgress')
    const reviewDots = Array.from(find('reviewsDots').querySelectorAll('span'))
    const wideReviews = window.matchMedia('(min-width: 768px)')
    let firstReview = 0
    const metrics = find('homeMetrics')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const metricCounters = Array.from(metrics.querySelectorAll<HTMLElement>('[data-metric-value]'), element => ({
      element,
      target: Number(element.dataset.metricValue),
      finalText: element.textContent,
    }))
    const metricFormat = new Intl.NumberFormat('en')
    let counterFrame = 0
    let metricObserver: IntersectionObserver | undefined

    function stopMetricAnimation() {
      cancelAnimationFrame(counterFrame)
      for (const { element, finalText } of metricCounters) element.textContent = finalText
    }

    if (!reducedMotion.matches && typeof IntersectionObserver !== 'undefined') {
      metricObserver = new IntersectionObserver(([entry], observer) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        if (reducedMotion.matches) return

        const startedAt = performance.now()
        function count(now: number) {
          const progress = Math.min(1, Math.max(0, (now - startedAt) / 1100))
          const eased = 1 - (1 - progress) ** 3
          for (const { element, target } of metricCounters) {
            const value = metricFormat.format(Math.round(target * eased))
            if (element.textContent !== value) element.textContent = value
          }
          if (progress < 1) counterFrame = requestAnimationFrame(count)
        }
        counterFrame = requestAnimationFrame(count)
      }, { threshold: 0.25 })
      metricObserver.observe(metrics)
      reducedMotion.addEventListener('change', stopMetricAnimation)
    }

    function updateReviewControls() {
      const pageSize = wideReviews.matches ? 2 : 1
      firstReview -= firstReview % pageSize
      const end = Math.min(firstReview + pageSize, reviewCards.length)
      reviewCards.forEach((card, index) => {
        card.hidden = index < firstReview || index >= end
      })
      reviewsPrevious.disabled = firstReview === 0
      reviewsNext.disabled = end >= reviewCards.length
      const currentPage = firstReview / pageSize
      const pageCount = Math.ceil(reviewCards.length / pageSize)
      reviewsProgress.textContent = 'Page ' + (currentPage + 1) + ' of ' + pageCount
      reviewDots.forEach((dot, index) => {
        dot.hidden = index >= pageCount
        dot.classList.toggle('is-current', index === currentPage)
      })
    }

    function closeDropdowns(openId?: string) {
      for (const trigger of root!.querySelectorAll<HTMLElement>('[data-home-action="toggleNavDropdown"]')) {
        const id = trigger.dataset.homeValue!
        setHidden(id, id !== openId)
        trigger.setAttribute('aria-expanded', String(id === openId))
      }
    }

    function openDialog(id: string) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog = find(id)
      setHidden(id, false)
      dialog.querySelector<HTMLElement>('[data-home-action="closeModal"]')?.focus()
    }

    function closeDialog() {
      dialog?.classList.add('hidden')
      dialog = undefined
      previousFocus?.focus()
    }

    function setMobileMenu(open: boolean) {
      mobileMenu.classList.toggle('hidden', !open)
      mobileToggle.setAttribute('aria-expanded', String(open))
    }

    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      if (!mobileMenu.classList.contains('hidden') && !mobileToggle.contains(event.target) &&
        (!mobileMenu.contains(event.target) || event.target.closest('#mobileMenu a'))) {
        setMobileMenu(false)
      }
      const authLink = event.target.closest<HTMLAnchorElement>('a[href="/signup"], a[href="/login"]')
      if (authLink && root!.contains(authLink) && !event.defaultPrevented &&
        event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
        typeof HTMLDialogElement.prototype.showModal === 'function') {
        event.preventDefault()
        setAuthMode(authLink.pathname === '/signup' ? 'signup' : 'login')
        return
      }

      const control = event.target.closest<HTMLElement>('[data-home-action]')
      const action = control?.dataset.homeAction
      const value = control?.dataset.homeValue ?? ''

      if (!event.target.closest('#servicesDropdownWrapper, #resourcesDropdownWrapper')) closeDropdowns()
      if (event.target === dialog) closeDialog()

      switch (action) {
        case 'toggleNavDropdown':
          closeDropdowns(find(value).classList.contains('hidden') ? value : undefined)
          break
        case 'closeAllDropdowns':
          closeDropdowns()
          break
        case 'toggleMobileMenu':
          setMobileMenu(mobileMenu.classList.contains('hidden'))
          break
        case 'find-tracking':
          closeDropdowns()
          find('heroWidget').scrollIntoView({ behavior: 'smooth' })
          find('trackingNumberInput').focus({ preventScroll: true })
          break
        case 'page-reviews': {
          const pageSize = wideReviews.matches ? 2 : 1
          const lastPage = Math.floor((reviewCards.length - 1) / pageSize) * pageSize
          firstReview = Math.min(lastPage, Math.max(0, firstReview + (value === 'previous' ? -pageSize : pageSize)))
          updateReviewControls()
          break
        }
        case 'openBookingModal':
          find<HTMLFormElement>('bookingForm').reset()
          find<HTMLSelectElement>('bookingServiceType').value = value || 'Ocean Contract FCL/LCL'
          setHidden('bookingConfirmation', true)
          openDialog('bookingModal')
          break
        case 'closeModal':
          closeDialog()
          break
      }
    }

    function handleSubmit(event: SubmitEvent) {
      if (!(event.target instanceof HTMLFormElement)) return
      if (event.target.getAttribute('action') === '/track') {
        const number = find<HTMLInputElement>('trackingNumberInput').value.trim().toUpperCase()
        if (trackingPattern.test(number)) {
          event.preventDefault()
          router.push(`/track/${number}`)
        }
        return
      }
      const action = event.target.dataset.homeSubmit
      if (!action) return
      event.preventDefault()

      if (action === 'submitBookingForm') setHidden('bookingConfirmation', false)
      if (action === 'handleNewsletterSubmit') {
        find('newsletterFeedback').textContent = 'Newsletter sign-up is unavailable.'
        setHidden('newsletterFeedback', false)
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (dialog) closeDialog()
        else if (!mobileMenu.classList.contains('hidden')) {
          setMobileMenu(false)
          mobileToggle.focus()
        } else closeDropdowns()
      }
      if (event.key !== 'Tab' || !dialog) return
      const controls = dialog.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea')
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }

    root.addEventListener('submit', handleSubmit)
    wideReviews.addEventListener('change', updateReviewControls)
    updateReviewControls()
    document.addEventListener('click', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      metricObserver?.disconnect()
      reducedMotion.removeEventListener('change', stopMetricAnimation)
      stopMetricAnimation()
      root.removeEventListener('submit', handleSubmit)
      wideReviews.removeEventListener('change', updateReviewControls)
      document.removeEventListener('click', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [router, showDashboard])

  return (
    <>
      <div
        ref={rootRef}
        className="atlas-home antialiased selection:bg-uthao-orange selection:text-white"
        dangerouslySetInnerHTML={{ __html: landingMarkup(showDashboard) }}
      />
      <AuthAccessDialog mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode} />
    </>
  )
}
