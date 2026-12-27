//	Arabic weather descriptions
//
//	Bonjourr's weather service answers in English whatever language is asked for
//	(verified: the same request with lang=ar still returns "Clear"), so the
//	description is translated here, in Egyptian Arabic rather than word for word.
//	Anything not in the table falls back to the normalised condition and, failing
//	that, stays in English instead of inventing a phrase.

const descriptions: Record<string, string> = {
	clear: 'صافي',
	sunny: 'شمس',
	'clear sky': 'صافي',
	'mostly clear': 'صافي غالبًا',
	'mostly sunny': 'شمس غالبًا',
	fair: 'صافي غالبًا',
	'partly cloudy': 'غيوم متفرقة',
	'partly sunny': 'شمس وغيوم',
	cloudy: 'غايم',
	overcast: 'غايم تمامًا',
	'broken clouds': 'غيوم متقطعة',
	fog: 'شبورة',
	foggy: 'شبورة',
	mist: 'شبورة خفيفة',
	misty: 'شبورة خفيفة',
	haze: 'أتربة في الجو',
	hazy: 'أتربة في الجو',
	smoke: 'دخان في الجو',
	dust: 'أتربة',
	sand: 'رمال في الجو',
	windy: 'جو عاصف',
	drizzle: 'رذاذ',
	'light drizzle': 'رذاذ خفيف',
	'heavy drizzle': 'رذاذ كثيف',
	'freezing drizzle': 'رذاذ متجمد',
	'light freezing drizzle': 'رذاذ متجمد خفيف',
	rain: 'مطر',
	'light rain': 'مطر خفيف',
	'heavy rain': 'مطر غزير',
	'rain showers': 'زخات مطر',
	'light rain showers': 'زخات مطر خفيفة',
	'heavy rain showers': 'زخات مطر غزيرة',
	'showers': 'زخات مطر',
	'patchy rain possible': 'مطر متقطع',
	'freezing rain': 'مطر متجمد',
	'light freezing rain': 'مطر متجمد خفيف',
	'heavy freezing rain': 'مطر متجمد غزير',
	thunderstorm: 'عاصفة رعدية',
	thunderstorms: 'عاصفة رعدية',
	'light thunderstorm': 'عاصفة رعدية خفيفة',
	'heavy thunderstorm': 'عاصفة رعدية جامدة',
	'thunder and rain': 'رعد ومطر',
	hail: 'برد',
	'light hail': 'برد خفيف',
	'heavy hail': 'برد كتير',
	sleet: 'مطر متجمد',
	'light sleet': 'مطر متجمد خفيف',
	'heavy sleet': 'مطر متجمد غزير',
	'sleet showers': 'زخات مطر متجمد',
	snow: 'تلج',
	'light snow': 'تلج خفيف',
	'heavy snow': 'تلج كتير',
	'snow showers': 'زخات تلج',
	'light snow showers': 'زخات تلج خفيفة',
	'heavy snow showers': 'زخات تلج',
	blizzard: 'عاصفة تلج',
	'cloudy with rain': 'غيوم ومطر',
	'cloudy with snow': 'غيوم وتلج',
	'snow and rain': 'تلج ومطر',
	'rain and snow': 'مطر وتلج',
	'light rain with thunder': 'مطر خفيف مع رعد',
	tornado: 'إعصار',
	'tropical storm': 'عاصفة استوائية',
	duststorm: 'عاصفة أتربة',
	'dust storm': 'عاصفة أتربة',
}

const conditions: Record<string, string> = {
	clearsky: 'صافي',
	fewclouds: 'غيوم متفرقة',
	brokenclouds: 'غيوم متقطعة',
	overcastclouds: 'غايم',
	sunnyrain: 'شمس ومطر',
	lightrain: 'مطر خفيف',
	rain: 'مطر',
	thunderstorm: 'عاصفة رعدية',
	snow: 'تلج',
	mist: 'شبورة',
}

const prefixes = ['isolated ', 'scattered ', 'patchy ', 'areas of ']

function lookup(description: string): string | undefined {
	const key = description.trim().toLowerCase()
	const direct = descriptions[key]

	if (direct) {
		return direct
	}

	for (const prefix of prefixes) {
		if (key.startsWith(prefix)) {
			const rest = descriptions[key.slice(prefix.length)]

			if (rest) {
				return rest
			}
		}
	}

	return undefined
}

export function arabicWeather(description: string, condition?: string): string {
	const translated = lookup(description)

	if (translated) {
		return translated
	}

	if (condition) {
		const fromCondition = conditions[condition]

		if (fromCondition) {
			return fromCondition
		}
	}

	console.info('[tabify] weather description left in English:', description)

	return description
}
