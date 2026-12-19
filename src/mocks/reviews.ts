import { Review } from '../types/review';

const reviews: Review[] = [
  {
    id: 'review-1',
    date: '2026-11-18T10:30:00.000Z',
    user: {
      name: 'Максим',
      avatarUrl: '/img/avatar-max.jpg',
      isPro: true
    },
    comment: 'Отличное место для отдыха! Квартира чистая, уютная, всё необходимое есть. Расположение очень удобное. Обязательно остановлюсь здесь ещё раз!',
    rating: 5
  },
  {
    id: 'review-2',
    date: '2026-10-25T14:15:00.000Z',
    user: {
      name: 'Анна',
      avatarUrl: '/img/avatar-angelina.jpg',
      isPro: false
    },
    comment: 'Нам очень понравилось проживание. Хозяин приветливый, заселение прошло без проблем. В квартире было комфортно и спокойно.',
    rating: 4
  },
  {
    id: 'review-3',
    date: '2026-09-12T09:00:00.000Z',
    user: {
      name: 'Ольга',
      avatarUrl: '/img/avatar.svg',
      isPro: true
    },
    comment: 'Хорошая квартира, полностью соответствует описанию. Удобное расположение, рядом есть магазины и кафе. Рекомендую!',
    rating: 5
  }
];

export default reviews;
