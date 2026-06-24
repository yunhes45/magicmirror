import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import 'dayjs/locale/en'

export const config = {
  locale: 'ko',
  city: 'Seoul',
  timezone: 'Asia/Seoul',
}

dayjs.locale(config.locale)