// Prayer widget: collapsed it shows the next prayer and how long is left;
// opened it shows the five prayers with their times. Bonjourr's own type and
// colour only, no extra colour, no glow.

import { arabicCountdown, nextPrayer, prayerTimes } from './times.ts'

import type { Prayer } from './times.ts'
import type { Sync } from '../../../types/sync.ts'

const FIVE = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']

let container: HTMLElement | null = null
let toggle: HTMLButtonElement | null = null
let city: HTMLElement | null = null
let nextName: HTMLElement | null = null
let countdown: HTMLElement | null = null
let list: HTMLElement | null = null
let timer: ReturnType<typeof setInterval> | undefined
let settings: Sync['prayer'] | undefined
let open = false

export function prayer(init?: Sync): void {
    if (!init) {
        return
    }

    prayerSettings(init.prayer)
}

export function prayerSettings(next: Sync['prayer']): void {
    container = document.getElementById('prayer')
    toggle = document.getElementById('prayer-toggle') as HTMLButtonElement
    city = document.getElementById('prayer-city')
    nextName = document.getElementById('prayer-next')
    countdown = document.getElementById('prayer-count')
    list = document.getElementById('prayer-list')

    if (!container || !toggle || !city || !nextName || !countdown || !list) {
        return
    }

    if (!next || next.on === false) {
        container.classList.add('hidden')
        return
    }

    settings = next
    container.classList.remove('hidden')
    city.textContent = next.city

    toggle.onclick = () => setOpen(!open)

    setOpen(open)
    clearInterval(timer)
    timer = setInterval(render, 20000)
}

function setOpen(value: boolean): void {
    open = value

    container?.classList.toggle('open', open)
    toggle?.setAttribute('aria-expanded', String(open))

    render()
}

function render(): void {
    if (!settings || !list || !nextName || !countdown) {
        return
    }

    const now = new Date()
    const all = prayerTimes(now, settings.lat, settings.lon, settings.fajrAngle, settings.ishaAngle)
    const five = all.filter((item) => FIVE.includes(item.name))
    const next = nextPrayer(five, now)

    if (next) {
        nextName.textContent = next.prayer.name
        countdown.textContent = arabicCountdown(next.prayer.date.getTime() - now.getTime())
    } else {
        const tomorrow = prayerTimes(
            new Date(now.getTime() + 86400000),
            settings.lat,
            settings.lon,
            settings.fajrAngle,
            settings.ishaAngle,
        )
        const fajr = tomorrow.find((item) => item.name === 'الفجر') as Prayer
        nextName.textContent = 'الفجر'
        countdown.textContent = arabicCountdown(fajr.date.getTime() - now.getTime())
    }

    if (!open) {
        list.textContent = ''
        return
    }

    list.textContent = ''

    for (const item of five) {
        const element = document.createElement('span')
        const name = document.createElement('span')
        const time = document.createElement('span')

        element.className = 'prayer-item'
        name.className = 'prayer-name'
        time.className = 'prayer-time'

        name.textContent = item.name
        time.textContent = clockTime(item.date)
        element.append(name, time)

        if (next && item.name === next.prayer.name) {
            element.classList.add('next')
        }

        list.appendChild(element)
    }
}

// 24-hour clock in the city's timezone, no leading zero: 5:21
function clockTime(date: Date): string {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: settings?.tz ?? 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(date)

    return parts.replace(/^0/, '')
}
