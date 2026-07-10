// Моковые данные для ebagram (демо-контент, без реального бэкенда)

export const me = {
  name: 'Настя',
  phone: '+7 (904) 228-89-12',
  username: '@ebanaya',
  bio: 'Номер, имя пользователя, «О себе»',
  birthday: '02 апр.',
  avatarColor: 'var(--av-purple)',
  initials: 'Н',
  status: 'в сети',
}

export const folders = ['Все', 'Личные', 'Работа', 'Каналы', 'Боты', 'Непрочит.']

export const chats = [
  {
    id: 'saved',
    name: 'Избранное',
    last: 'project url:https://ghccdagxkyzkckdrumr…',
    time: 'ср',
    color: 'var(--av-blue)',
    icon: 'bookmark',
    pinned: true,
  },
  {
    id: 'slava',
    name: 'ВЯЧЕСЛАВ',
    last: 'во скок',
    time: '10:37',
    color: 'var(--av-blue)',
    initials: 'В',
    status: 'был(а) в 10:43',
  },
  {
    id: 'cart',
    name: 'Тележка магазина',
    last: 'SweetsoL: Каждый шейдер замер…',
    time: '10:37',
    color: 'var(--av-green)',
    initials: 'Т',
    muted: true,
    unread: 76,
  },
  {
    id: 'em',
    name: 'EM Chat Group',
    last: 'Nguyễn Tùng: e có Artlist 80k, 180…',
    time: '10:36',
    color: 'var(--av-orange)',
    initials: 'EM',
    muted: true,
    unread: 870,
  },
  {
    id: 'darina',
    name: 'дарина',
    last: 'так же щас сижу',
    time: '10:36',
    color: 'var(--av-purple)',
    initials: 'д',
    outgoing: true,
    read: true,
  },
  {
    id: 'topor',
    name: 'Топор+',
    last: '▶ Анекдот дня: в России «колдун…',
    time: '10:36',
    color: 'var(--av-red)',
    initials: 'Т',
    muted: true,
    unread: 17,
  },
  {
    id: 'manga',
    name: 'Manga Channel',
    last: '#Cecilia #ZenlessZoneZero #video',
    time: '10:35',
    color: 'var(--av-teal)',
    initials: 'M',
    muted: true,
    unread: 19,
  },
  {
    id: 'yuuki',
    name: 'YuukiPS',
    last: '# General Russia, English, Rose: Hey there…',
    time: '10:35',
    color: 'var(--av-blue)',
    initials: 'Y',
    muted: true,
  },
  {
    id: 'vika',
    name: 'Вика Бк',
    last: 'скинь фотки потом',
    time: '09:58',
    color: 'var(--av-purple)',
    initials: 'В',
    outgoing: true,
    read: true,
  },
  {
    id: 'nikita',
    name: 'Никита Мс',
    last: 'ок договорились',
    time: '09:41',
    color: 'var(--av-teal)',
    initials: 'Н',
  },
]

export const contactActions = [
  { id: 'invite', label: 'Пригласить друзей', color: 'var(--av-blue)', icon: 'invite' },
  { id: 'calls', label: 'Недавние звонки', color: 'var(--av-green)', icon: 'phone' },
]

export const contacts = [
  { id: 'slava', name: 'ВЯЧЕСЛАВ', status: 'в сети', online: true, color: 'var(--av-blue)', initials: 'В' },
  { id: 'vika', name: 'Вика Бк', status: 'в сети', online: true, color: 'var(--av-purple)', initials: 'В' },
  { id: 'darina', name: 'дарина', status: 'был(а) в 10:36', color: 'var(--av-purple)', initials: 'д' },
  { id: 'nikita', name: 'Никита Мс', status: 'был(а) в 10:36', color: 'var(--av-teal)', initials: 'Н' },
  { id: 'driver', name: 'Водитель Ивл', status: 'был(а) в 10:32', color: 'var(--av-red)', initials: 'ВО' },
  { id: 'gul', name: 'Гюлюстан', status: 'был(а) в 10:32', color: 'var(--av-red)', initials: 'Г' },
  { id: 'eva', name: 'Ева Бк', status: 'был(а) в 10:28', color: 'var(--av-green)', initials: 'Е' },
  { id: 'unknown', name: '+7 (958) 170-51-53', status: 'был(а) в 10:28', color: 'var(--av-orange)', initials: '#' },
  { id: 'dasha', name: 'даша', status: 'был(а) вчера', color: 'var(--av-teal)', initials: 'д' },
]

export const settingsGroups = [
  { id: 'account', title: 'Аккаунт', subtitle: 'Номер, имя пользователя, «О себе»', color: 'var(--av-blue)', icon: 'user' },
  { id: 'chats', title: 'Настройки чатов', subtitle: 'Обои, ночной режим, анимации', color: 'var(--av-orange)', icon: 'chat' },
  { id: 'privacy', title: 'Конфиденциальность', subtitle: 'Время захода, устройства, ключи доступа', color: 'var(--av-green)', icon: 'lock' },
  { id: 'notif', title: 'Уведомления', subtitle: 'Звуки, звонки, счётчик сообщений', color: 'var(--av-red)', icon: 'bell' },
  { id: 'data', title: 'Данные и память', subtitle: 'Настройки загрузки медиафайлов', color: 'var(--av-blue)', icon: 'data' },
  { id: 'folders', title: 'Папки с чатами', subtitle: 'Сортировка чатов по папкам', color: 'var(--accent)', icon: 'folder' },
  { id: 'devices', title: 'Устройства', subtitle: 'Управление активными сеансами', color: 'var(--av-teal)', icon: 'devices' },
]

// Сообщения для экрана переписки с ВЯЧЕСЛАВ
export const conversation = {
  id: 'slava',
  name: 'ВЯЧЕСЛАВ',
  status: 'был(а) в 10:43',
  color: 'var(--av-blue)',
  initials: 'В',
  pinned: 'подшар оформить мгновенно',
  messages: [
    { id: 1, text: 'ну гдето до 10', time: '10:38', out: true, read: true },
    { id: 2, text: 'маловато ладно я спать тогда буду', time: '10:38' },
    { id: 3, text: 'ну или я могу попробовать не спать щас хотя сомневаюсь что смогу', time: '10:39' },
    { id: 4, text: 'так можно сказать слово война типо', time: '10:42' },
    { id: 5, text: 'и ему ничего не было бы', time: '10:42' },
    { id: 6, text: 'просто я хз либо заставили либо тёмный принц зассал', time: '10:42' },
    { id: 7, text: 'ну там видно будет короче', time: '10:43', out: true, read: false },
  ],
}
