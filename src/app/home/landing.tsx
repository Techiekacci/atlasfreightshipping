'use client'

import { useEffect, useRef } from 'react'
import { landingMarkup } from './landing-markup'

const activeTab = ['bg-uthao-gold', 'text-slate-950', 'font-semibold', 'shadow-md']
const inactiveTab = ['text-white/85', 'hover:text-white', 'font-medium']
const activeCorridor = ['bg-slate-900', 'text-white']
const inactiveCorridor = ['bg-slate-100', 'text-slate-700', 'hover:bg-slate-200']

function setClasses(element: Element, active: boolean, selected: string[], unselected: string[]) {
  element.classList.remove(...(active ? unselected : selected))
  element.classList.add(...(active ? selected : unselected))
  element.setAttribute('aria-pressed', String(active))
}

export function Landing() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
    const setHidden = (id: string, hidden: boolean) => find(id).classList.toggle('hidden', hidden)
    let dialog: HTMLElement | undefined
    let previousFocus: HTMLElement | null
    let swapRotation = 0

    function closeDropdowns(openId?: string) {
      for (const trigger of root!.querySelectorAll<HTMLElement>('[data-home-action="toggleNavDropdown"]')) {
        const id = trigger.dataset.homeValue!
        setHidden(id, id !== openId)
        trigger.setAttribute('aria-expanded', String(id === openId))
      }
    }

    function selectTab(tab: string) {
      for (const name of ['tracking', 'schedules']) {
        const selected = name === tab
        setClasses(find(name === 'tracking' ? 'tabTracking' : 'tabSchedules'), selected, activeTab, inactiveTab)
        setHidden(name + 'Panel', !selected)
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

    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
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
        case 'toggleMobileMenu': {
          const hidden = find('mobileMenu').classList.toggle('hidden')
          root!.querySelector('[aria-label="Toggle Menu"]')?.setAttribute('aria-expanded', String(!hidden))
          break
        }
        case 'find-tracking':
          closeDropdowns()
          selectTab('tracking')
          find('heroWidget').scrollIntoView({ behavior: 'smooth' })
          find('trackingNumberInput').focus({ preventScroll: true })
          break
        case 'switchWidgetTab':
          selectTab(value)
          break
        case 'swapPorts': {
          const origin = find<HTMLSelectElement>('originPortSelect')
          const destination = find<HTMLSelectElement>('destinationPortSelect')
          const canSwap = Array.from(origin.options).some(option => option.value === destination.value)
            && Array.from(destination.options).some(option => option.value === origin.value)
          if (!canSwap) break
          const previousOrigin = origin.value
          origin.value = destination.value
          destination.value = previousOrigin
          swapRotation += 180
          find('swapPortsBtn').style.transform = 'translateY(-50%) rotate(' + swapRotation + 'deg)'
          break
        }
        case 'selectCorridor':
          for (const button of root!.querySelectorAll<HTMLElement>('[data-corridor]')) {
            setClasses(button, button.dataset.corridor === value, activeCorridor, inactiveCorridor)
          }
          for (const card of root!.querySelectorAll<HTMLElement>('[data-corridor-card]')) {
            card.classList.toggle('hidden', card.dataset.corridorCard !== value)
          }
          break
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
      const action = event.target.dataset.homeSubmit
      if (!action) return
      event.preventDefault()

      if (action === 'handleScheduleSearch') openDialog('resultsModal')
      if (action === 'submitBookingForm') setHidden('bookingConfirmation', false)
      if (action === 'handleNewsletterSubmit') {
        find('newsletterFeedback').textContent = 'Newsletter sign-up is unavailable.'
        setHidden('newsletterFeedback', false)
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (dialog) closeDialog()
        else closeDropdowns()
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
    document.addEventListener('click', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      root.removeEventListener('submit', handleSubmit)
      document.removeEventListener('click', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className="atlas-home antialiased selection:bg-uthao-orange selection:text-white"
      dangerouslySetInnerHTML={{ __html: landingMarkup }}
    />
  )
}
