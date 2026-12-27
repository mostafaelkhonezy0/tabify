import { langList } from './langs.ts'

import type { Navigator } from '../types/shared.ts'
import type { Local } from '../types/local.ts'
import type { Sync } from '../types/sync.ts'

const navigator = globalThis.navigator as Navigator
const iosUA = 'iPad Simulator|iPhone Simulator|iPod Simulator|iPad|iPhone|iPod'.split('|')
const mobileUA = 'Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini'.split('|')

export const CURRENT_VERSION = '22.4.0'

declare const BUILD_VERSION: string

// comes from the VERSION file at build time (tasks/build.ts)
export const TABIFY_VERSION = typeof BUILD_VERSION === 'string' ? BUILD_VERSION : '1.1.0'

export const API_DOMAIN = 'https://tabify-api.elkhonizy6.workers.dev'

export const ENVIRONNEMENT: 'PROD' | 'DEV' | 'TEST' = globalThis.ENV ?? 'TEST'

export const TAB_ID = Date.now().toString(36) + Math.random().toString(36).slice(2)

export const tabsBc = new BroadcastChannel('tabify_tabs')

export const SYSTEM_OS = iosUA.includes(navigator.platform) ||
        (navigator.userAgent?.includes('Mac') && 'ontouchend' in document)
    ? 'ios'
    : navigator.appVersion?.includes('Macintosh')
    ? 'mac'
    : navigator.appVersion?.includes('Windows')
    ? 'windows'
    : navigator.userAgent?.toLowerCase()?.includes('android')
    ? 'android'
    : 'unknown'

export const PLATFORM = globalThis.location?.protocol === 'moz-extension:'
    ? 'firefox'
    : globalThis.location?.protocol === 'chrome-extension:'
    ? 'chrome'
    : globalThis.location?.protocol === 'safari-web-extension:'
    ? 'safari'
    : 'online'

export const BROWSER = navigator?.userAgentData?.brands.some((b) => b.brand === 'Microsoft Edge')
    ? 'edge'
    : navigator?.userAgentData?.brands.some((b) => b.brand === 'Opera')
    ? 'opera'
    : navigator?.userAgentData?.brands.some((b) => b.brand === 'Chromium')
    ? 'chrome'
    : navigator.userAgent?.toLowerCase()?.indexOf('firefox') > -1
    ? 'firefox'
    : navigator.userAgent?.toLowerCase()?.indexOf('safari') > -1
    ? 'safari'
    : 'other'

export const EXTENSION: typeof chrome | typeof browser | undefined = PLATFORM === 'online'
    ? undefined
    : PLATFORM === 'firefox'
    ? browser
    : chrome

export const IS_MOBILE = navigator.userAgentData
    ? navigator.userAgentData.mobile
    : mobileUA.some((ua) => navigator.userAgent.includes(ua))

const DEFAULT_LANG = (() => {
    // Tabify is Arabic first, whatever the browser language is
    return 'ar' as keyof typeof langList
})()

// Tabify is Arabic first, like the language: temperatures start in Celsius
// whatever the browser language is. The user can still switch to Fahrenheit.
const DEFAULT_UNIT = 'metric'

export const SEARCHBAR_ENGINES = [
    'default',
    'google',
    'ddg',
    'startpage',
    'qwant',
    'yahoo',
    'bing',
    'brave',
    'ecosia',
    'lilo',
    'baidu',
    'custom',
] as const

export const SYNC_DEFAULT: Sync = {
    about: {
        browser: PLATFORM,
        version: CURRENT_VERSION,
    },
    advanced: {
        altMode: true,
        escKey: true,
        mouseWheelOnGroups: true,
    },
    showall: false,
    lang: DEFAULT_LANG,
    dark: 'system',
    favicon: '',
    tabtitle: '',
    greeting: '',
    greetingsize: '3',
    greetingsmode: 'auto',
    pagegap: 1,
    pagewidth: 1600,
    time: true,
    main: true,
    dateformat: 'auto',
    customdate: '%A, %e %B %Y',
    quicklinks: true,
    textShadow: 0,
    announcements: 'off',
    review: 0,
    css: '',
    hide: {},
    linkstyle: 'medium',
    linktitles: true,
    linkbackgrounds: true,
    linknewtab: false,
    linksrow: 6,
    linkiconradius: 1.1,
    linkgroups: {
        on: false,
        selected: 'default',
        groups: ['default'],
        pinned: [],
        synced: [],
    },
    backgrounds: {
        type: 'color',
        fadein: 0,
        blur: 0,
        bright: 1,
        frequency: 'hour',
        color: '#0a0a0a',
        urls: '',
        images: 'tabify-images-daylight',
        videos: 'tabify-videos-daylight',
        mute: true,
        queries: {},
        texture: {
            type: 'none',
        },
    },
    prayer: {
        on: true,
        city: 'دمنهور',
        lat: 31.0341,
        lon: 30.4682,
        tz: 'Africa/Cairo',
        method: 'egypt',
        fajrAngle: 19.5,
        ishaAngle: 17.5,
    },
    clock: {
        size: 1,
        ampm: false,
        analog: false,
        seconds: false,
        ampmlabel: false,
        ampmposition: 'top-left',
        worldclocks: false,
        timezone: 'auto',
    },
    analogstyle: {
        face: 'none',
        hands: 'modern',
        shape: 'round',
        border: '#ffff',
        background: '#fff2',
    },
    worldclocks: [],
    weather: {
        city: undefined,
        unit: DEFAULT_UNIT,
        show_unit: false,
        provider: '',
        moreinfo: 'none',
        forecast: 'auto',
        temperature: 'actual',
        geolocation: 'approximate',
    },
    greetingscustom: {
        morning: '',
        afternoon: '',
        evening: '',
        lateevening: '',
        night: '',
    },
    notes: {
        on: false,
        width: 40,
        opacity: 0.1,
        align: 'left',
    },
    searchbar: {
        on: false,
        opacity: 0.1,
        newtab: false,
        suggestions: true,
        engine: 'default',
        request: '',
        placeholder: '--sb-default-placeholder--',
    },
    quotes: {
        on: false,
        author: false,
        type: DEFAULT_LANG === 'zh-CN' ? 'hitokoto' : 'classic',
        frequency: 'day',
        last: undefined,
    },
    pomodoro: {
        on: false,
        mode: 'pomodoro',
        pause: 0,
        end: 0,
        timeFor: {
            pomodoro: 1500,
            break: 300,
            longbreak: 1200,
        },
        focus: false,
        sound: true,
        volume: 0.7,
        alarm: 'marimba',
        history: [],
    },
    font: {
        family: '',
        size: '14',
        system: true,
        color: '#ffffff',
        weightlist: [],
        weight: SYSTEM_OS === 'windows' ? '400' : '300',
    },
    supporters: {
        enabled: false,
    },
    move: {
        selection: 'single',
        layouts: {},
    },
}

export const LOCAL_DEFAULT: Local = {
    syncType: PLATFORM === 'online' ? 'off' : 'browser',
    gistToken: '',
    userQuoteSelection: 0,
    translations: undefined,
    quotesCache: [],
    backgroundUrls: {},
    backgroundFiles: {},
    backgroundCollections: {},
    backgroundCompressFiles: true,
    backgroundLastChange: '',
    lastWeather: undefined,
}
