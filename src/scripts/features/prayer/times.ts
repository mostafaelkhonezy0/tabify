// Prayer times, computed on the device. No network call, no dependency.
// Method: Egyptian General Authority of Survey (Fajr 19.5°, Isha 17.5°).
// Solar position: low precision formulas from the Astronomical Almanac.

export type Prayer = {
    name: string
    date: Date
}

const sin = (deg: number) => Math.sin((deg * Math.PI) / 180)
const cos = (deg: number) => Math.cos((deg * Math.PI) / 180)
const tan = (deg: number) => Math.tan((deg * Math.PI) / 180)
const asin = (x: number) => (Math.asin(x) * 180) / Math.PI
const acos = (x: number) => (Math.acos(x) * 180) / Math.PI
const atan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI

export function prayerTimes(date: Date, lat: number, lon: number, fajrAngle = 19.5, ishaAngle = 17.5): Prayer[] {
    const midnightUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    const d = midnightUTC / 86400000 + 2440587.5 - 2451545.0

    const g = (357.529 + 0.98560028 * d) % 360
    const q = (280.459 + 0.98564736 * d) % 360
    const L = (q + 1.915 * sin(g) + 0.020 * sin(2 * g)) % 360
    const e = 23.439 - 0.00000036 * d

    const ra = atan2(cos(e) * sin(L), cos(L)) / 15
    const decl = asin(sin(e) * sin(L))

    let eqt = q / 15 - ra
    if (eqt > 12) eqt -= 24
    if (eqt < -12) eqt += 24

    // Solar noon in UTC hours
    const noon = 12 - lon / 15 - eqt

    const hourAngle = (angle: number) => acos((sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))) / 15
    const asrAltitude = (Math.atan(1 / (1 + tan(Math.abs(lat - decl)))) * 180) / Math.PI

    const at = (hours: number) => new Date(midnightUTC + hours * 3600000)

    const list: Prayer[] = [
        { name: 'الفجر', date: at(noon - hourAngle(-fajrAngle)) },
        { name: 'الشروق', date: at(noon - hourAngle(-0.833)) },
        { name: 'الظهر', date: at(noon) },
        { name: 'العصر', date: at(noon + hourAngle(asrAltitude)) },
        { name: 'المغرب', date: at(noon + hourAngle(-0.833)) },
        { name: 'العشاء', date: at(noon + hourAngle(-ishaAngle)) },
    ]

    return list
}

export function nextPrayer(list: Prayer[], now: Date): { prayer: Prayer; index: number } | undefined {
    for (let index = 0; index < list.length; index++) {
        if (list[index].date.getTime() > now.getTime()) {
            return { prayer: list[index], index }
        }
    }
    return undefined
}

// "بعد ٢ س ١٥ د"
export function arabicCountdown(ms: number): string {
    const total = Math.max(0, Math.round(ms / 60000))
    const h = Math.floor(total / 60)
    const m = total % 60

    if (h === 0) return `بعد ${m} د`
    if (m === 0) return `بعد ${h} س`
    return `بعد ${h} س ${m} د`
}
