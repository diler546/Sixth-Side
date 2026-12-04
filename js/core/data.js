export const DEFAULT_BRAND = Object.freeze({
  name: 'Шестая грань',
  slogan: 'Твой ход. Твои правила.',
  audience: 'Любители настольных игр',
  goal: 'Объединять людей за игровым столом',
  character: 'Загадочный, дерзкий, интеллектуальный',
  paletteId: 'midnight',
  accentName: 'Старая латунь',
  colors: { bg: '#171B18', text: '#EDE5D5', accent: '#B88A52' },
  fontId: 'oswald',
  fontSize: 48,
  fontWeight: 600,
  previewText: 'Каждый вечер — новая партия',
  logoId: 'dice',
  layoutId: 'classic',
  moves: 0
});

export const PALETTES = Object.freeze({
  midnight: { id: 'midnight', name: 'Полночь', subtitle: 'Строгость и баланс', colors: { bg: '#171B18', text: '#EDE5D5', accent: '#B88A52' } },
  red: { id: 'red', name: 'Красная ставка', subtitle: 'Риск и характер', colors: { bg: '#281619', text: '#F1E6D7', accent: '#B53E48' } },
  emerald: { id: 'emerald', name: 'Изумрудный стол', subtitle: 'Тишина и глубина', colors: { bg: '#142D25', text: '#F0E9D8', accent: '#C3A46B' } }
});

export const ACCENT_NAMES = Object.freeze({ midnight: 'Старая латунь', red: 'Бордовый акцент', emerald: 'Изумрудный акцент' });

export const FONTS = Object.freeze({
  oswald: { id: 'oswald', name: 'Oswald', stack: "'Oswald', 'Arial Narrow', sans-serif", purpose: 'Заголовки · Афиши · Акценты' },
  manrope: { id: 'manrope', name: 'Manrope', stack: "'Manrope', Arial, sans-serif", purpose: 'Текст · Интерфейс · Описания' }
});

export const LOGOS = Object.freeze([
  { id: 'dice', name: 'Шестигранник', description: 'Кубик с шестью точками' },
  { id: 'chip', name: 'Фишка', description: 'Круглый игровой жетон' },
  { id: 'orbit', name: 'Орбита', description: 'Знак из шести элементов' }
]);

export const CUBE_SECTIONS = Object.freeze(['passport', 'symbol', 'colors', 'type', 'table', 'final']);
export const ROULETTE_COLORS = Object.freeze([
  { name: 'Старая латунь', hex: '#B28A58' },
  { name: 'Бордовый бархат', hex: '#8F353F' },
  { name: 'Хвойная тень', hex: '#426653' },
  { name: 'Пыльная роза', hex: '#B87978' },
  { name: 'Сланцевый синий', hex: '#667C87' },
  { name: 'Старая кость', hex: '#D8C9AA' }
]);
