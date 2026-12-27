// Tabify: the settings panel's dropdowns open in Tabify's own surface instead of
// the browser's native popup, which is drawn by the operating system (system blue
// highlight, grey border, system shadow).
//
// The native <select> stays in the document: it keeps the value, the keyboard
// focus, the type-ahead and the screen-reader semantics. Only its popup is
// replaced, by a list we draw ourselves and keep in sync while it is open.

const ROW = 30 // fallback only: the real row height is measured from a rendered row
const ROW_CAP = 8 // rows shown before the list stops growing and scrolls inside itself
const FADE = 28 // how far the list's edge fades, roughly one row
const GAP = 6

let list: HTMLDivElement | null = null
let scroller: HTMLDivElement | null = null
let select: HTMLSelectElement | null = null
let options: HTMLOptionElement[] = []
let highlighted = -1
let startIndex = -1
let typed = ''
let typedAt = 0
let closing = false

function labelOf(option: HTMLOptionElement): string {
	return (option.label || option.textContent || '').trim()
}

function items(): HTMLLIElement[] {
	return list ? Array.from(list.querySelectorAll('li')) : []
}

function paint(): void {
	const lis = items()

	for (const [index, li] of lis.entries()) {
		li.dataset.hi = String(index === highlighted)
	}

	const active = lis[highlighted]

	if (!scroller || !active) {
		return
	}

	const box = scroller.getBoundingClientRect()
	const row = active.getBoundingClientRect()

	if (row.top < box.top) {
		scroller.scrollTop -= box.top - row.top
	} else if (row.bottom > box.bottom) {
		scroller.scrollTop += row.bottom - box.bottom
	}

	updateEdges()
}

// The list has no scrollbar: a small chevron marks each edge that has more content,
// and that edge's items fade out under it. Both are driven from the same reading of
// the scroll position, so a chevron and a fade always appear on the same side.
function updateEdges(): void {
	if (!list || !scroller) {
		return
	}

	const room = scroller.scrollHeight - scroller.clientHeight
	const more = room > 1
	const above = more && scroller.scrollTop > 1
	const below = more && scroller.scrollTop < room - 1
	const up = list.querySelector<HTMLElement>('.tfy-arrow[data-dir="up"]')
	const down = list.querySelector<HTMLElement>('.tfy-arrow[data-dir="down"]')

	scroller.style.setProperty('--fade-top', above ? `${FADE}px` : '0px')
	scroller.style.setProperty('--fade-bottom', below ? `${FADE}px` : '0px')

	if (up) {
		up.hidden = !above
	}

	if (down) {
		down.hidden = !below
	}
}

let glide = 0
let glideFrame = 0

function glideStep(): void {
	if (!scroller || !glide) {
		glideFrame = 0
		return
	}

	const before = scroller.scrollTop

	scroller.scrollTop += glide * 5
	updateEdges()

	if (scroller.scrollTop === before) {
		glide = 0
		glideFrame = 0
		return
	}

	glideFrame = requestAnimationFrame(glideStep)
}

function glideStart(dir: number): void {
	glide = dir

	if (!glideFrame) {
		glideFrame = requestAnimationFrame(glideStep)
	}
}

function glideStop(): void {
	glide = 0
}

function pageScroll(dir: number): void {
	if (!scroller) {
		return
	}

	const { row, pad } = metrics()
	const page = Math.max(row, scroller.clientHeight - row - pad)

	scroller.scrollTop += dir * page
	updateEdges()
}

function arrow(dir: 'up' | 'down'): HTMLDivElement {
	const el = document.createElement('div')
	const sign = dir === 'up' ? -1 : 1

	el.className = `tfy-arrow tfy-arrow-${dir}`
	el.dataset.dir = dir
	el.hidden = true
	el.setAttribute('aria-hidden', 'true')
	const path = dir === 'up' ? 'M17.9998 15C17.9998 15 13.5809 9.00001 11.9998 9C10.4187 8.99999 5.99985 15 5.99985 15' : 'M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9'
	el.innerHTML =
		'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">' +
		`<path d="${path}" stroke="currentColor" stroke-width="1.5" ` +
		'stroke-linecap="round" stroke-linejoin="round"/></svg>'

	el.addEventListener('pointerenter', () => glideStart(sign))
	el.addEventListener('pointerleave', glideStop)

	return el
}

// Row height and the list's own vertical padding, read from the rendered list so
// the cap stays correct if the row height or padding ever changes in CSS.
function metrics(): { row: number; pad: number } {
	const row = items()[0]?.offsetHeight || ROW
	const style = list ? getComputedStyle(list) : null
	const pad = style
		? parseFloat(style.paddingTop || '0') + parseFloat(style.paddingBottom || '0')
		: 12

	return { row, pad }
}

function position(): void {
	if (!list || !select) {
		return
	}

	const rect = select.getBoundingClientRect()
	const dir = getComputedStyle(select).direction
	const width = rect.width
	const { row, pad } = metrics()
	const cap = ROW_CAP * row + pad
	const wanted = Math.min(options.length * row + pad, cap)
	const below = window.innerHeight - rect.bottom - GAP - 8
	const above = rect.top - GAP - 8
	const fitsBelow = below >= Math.min(wanted, 180)
	const room = Math.max(row + pad, fitsBelow ? below : above)
	const height = Math.min(wanted, room)
	const top = fitsBelow ? rect.bottom + GAP : Math.max(8, rect.top - GAP - height)

	list.dir = dir
	list.style.width = `${Math.round(width)}px`
	list.style.height = `${Math.round(height)}px`
	list.style.top = `${Math.round(top)}px`
	list.style.left = `${Math.round(dir === 'rtl' ? rect.right - width : rect.left)}px`
}

function commit(index: number): void {
	const option = options[index]

	if (select && option && !option.disabled) {
		select.selectedIndex = index
		select.dispatchEvent(new Event('input', { bubbles: true }))
		select.dispatchEvent(new Event('change', { bubbles: true }))
	}

	close(false, true)
}

function close(restore: boolean, refocus: boolean): void {
	if (!list || closing) {
		return
	}

	closing = true

	if (restore && select && startIndex >= 0) {
		select.selectedIndex = startIndex
	}

	const previous = select
	glideStop()
	list.remove()
	list = null
	scroller = null
	select = null
	options = []
	highlighted = -1

	if (previous) {
		delete previous.dataset.tfyOpen
		previous.removeAttribute('aria-activedescendant')

		if (refocus) {
			previous.focus({ preventScroll: true })
		}
	}

	closing = false
}

function step(from: number, delta: number): number {
	const count = options.length

	for (let i = 1; i <= count; i++) {
		const index = (from + delta * i + count * count) % count

		if (!options[index]?.disabled) {
			return index
		}
	}

	return from
}

function search(): void {
	const count = options.length

	for (let i = 1; i <= count; i++) {
		const index = (highlighted + i + count) % count
		const label = labelOf(options[index]).toLocaleLowerCase()

		if (label.startsWith(typed)) {
			highlighted = index
			paint()
			return
		}
	}
}

function onKey(event: KeyboardEvent): void {
	if (!list) {
		const target = (event.target as Element | null)?.closest?.('select')

		if (!(target instanceof HTMLSelectElement) || !target.closest('#settings') || target.disabled) {
			return
		}

		if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
			event.preventDefault()
			open(target)
		}

		return
	}

	switch (event.key) {
		case 'Escape':
			event.preventDefault()
			close(true, true)
			return
		case 'Enter':
		case ' ':
			event.preventDefault()
			commit(highlighted)
			return
		case 'Tab':
			close(true, false)
			return
		case 'ArrowDown':
			event.preventDefault()
			highlighted = step(highlighted, 1)
			paint()
			return
		case 'ArrowUp':
			event.preventDefault()
			highlighted = step(highlighted, -1)
			paint()
			return
		case 'Home':
			event.preventDefault()
			highlighted = step(-1, 1)
			paint()
			return
		case 'End':
			event.preventDefault()
			highlighted = step(options.length, -1)
			paint()
			return
	}

	if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
		const now = Date.now()

		if (now - typedAt > 800) {
			typed = ''
		}

		typed += event.key.toLocaleLowerCase()
		typedAt = now
		event.preventDefault()
		search()
	}
}

function open(target: HTMLSelectElement): void {
	close(false, false)

	options = Array.from(target.options)

	if (!options.length || target.disabled) {
		return
	}

	select = target
	startIndex = target.selectedIndex
	highlighted = startIndex < 0 ? step(-1, 1) : startIndex
	typed = ''

	list = document.createElement('div')
	list.className = 'tfy-list'
	list.id = 'tfy-listbox'
	list.setAttribute('aria-hidden', 'true')

	const ul = document.createElement('ul')

	for (const [index, option] of options.entries()) {
		const li = document.createElement('li')

		li.textContent = labelOf(option)
		li.dataset.index = String(index)
		li.setAttribute('aria-selected', String(index === target.selectedIndex))

		if (option.disabled) {
			li.dataset.disabled = 'true'
		}

		ul.append(li)
	}

	scroller = document.createElement('div')
	scroller.className = 'tfy-scroll'
	scroller.append(ul)
	scroller.addEventListener('scroll', updateEdges)

	list.append(scroller)
	list.append(arrow('up'), arrow('down'))
	list.addEventListener('pointermove', onListMove)
	document.body.append(list)

	target.dataset.tfyOpen = 'true'
	position()
	paint()
}

function onListMove(event: PointerEvent): void {
	const li = (event.target as Element | null)?.closest?.('li')
	const index = Number(li?.dataset.index ?? '-1')

	if (index >= 0 && index !== highlighted && !options[index]?.disabled) {
		highlighted = index
		paint()
	}
}

function onPointerDown(event: PointerEvent | MouseEvent): void {
	const node = event.target as Element | null
	const arrowHit = node?.closest?.('.tfy-arrow')

	if (arrowHit) {
		event.preventDefault()
		event.stopPropagation()
		pageScroll(arrowHit.getAttribute('data-dir') === 'up' ? -1 : 1)

		return
	}

	const inside = node?.closest?.('.tfy-list')

	if (inside) {
		const li = (node as Element).closest('li')
		const index = Number(li?.dataset.index ?? '-1')

		event.preventDefault()
		event.stopPropagation()

		if (index >= 0) {
			commit(index)
		}

		return
	}

	const target = node?.closest?.('select')

	if (list && select && target === select) {
		event.preventDefault()
		close(true, true)
		return
	}

	if (list && target !== select) {
		close(true, false)
	}

	if (target instanceof HTMLSelectElement && target.closest('#settings') && !target.disabled) {
		event.preventDefault()
		target.focus({ preventScroll: true })
		open(target)
	}
}

function onScroll(event: Event): void {
	const node = event.target as Element | null

	if (node?.closest?.('.tfy-list') || !list || !select) {
		return
	}

	const rect = select.getBoundingClientRect()

	if (rect.bottom < 0 || rect.top > window.innerHeight) {
		close(true, false)
		return
	}

	position()
}

export function customSelects(): void {
	document.addEventListener('pointerdown', onPointerDown, true)
	document.addEventListener('keydown', onKey, true)
	window.addEventListener('resize', () => close(true, false))
	window.addEventListener('scroll', onScroll, true)
}
