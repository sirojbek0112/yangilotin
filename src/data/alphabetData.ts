import { ConversionMode } from '../utils/uzbekConverter';

export interface AlphabetLetter {
  order: number;
  upper: string;
  lower: string;
  oldEquivalent: string;
  exampleOld: string;
  exampleNew: string;
  isChanged: boolean;
}

export const NEW_UZBEK_ALPHABET: AlphabetLetter[] = [
  { order: 1, upper: 'A', lower: 'a', oldEquivalent: 'A a', exampleOld: 'a’lo', exampleNew: 'a’lo', isChanged: false },
  { order: 2, upper: 'B', lower: 'b', oldEquivalent: 'B b', exampleOld: 'bog‘', exampleNew: 'boğ', isChanged: false },
  { order: 3, upper: 'D', lower: 'd', oldEquivalent: 'D d', exampleOld: 'do‘st', exampleNew: 'döst', isChanged: false },
  { order: 4, upper: 'E', lower: 'e', oldEquivalent: 'E e', exampleOld: 'e’lon', exampleNew: 'e’lon', isChanged: false },
  { order: 5, upper: 'F', lower: 'f', oldEquivalent: 'F f', exampleOld: 'fikr', exampleNew: 'fikr', isChanged: false },
  { order: 6, upper: 'G', lower: 'g', oldEquivalent: 'G g', exampleOld: 'gul', exampleNew: 'gul', isChanged: false },
  { order: 7, upper: 'Ğ', lower: 'ğ', oldEquivalent: 'G‘ g‘', exampleOld: 'g‘alaba', exampleNew: 'ğalaba', isChanged: true },
  { order: 8, upper: 'H', lower: 'h', oldEquivalent: 'H h', exampleOld: 'harf', exampleNew: 'harf', isChanged: false },
  { order: 9, upper: 'I', lower: 'i', oldEquivalent: 'I i', exampleOld: 'ishonch', exampleNew: 'işonç', isChanged: false },
  { order: 10, upper: 'J', lower: 'j', oldEquivalent: 'J j', exampleOld: 'jamiyat', exampleNew: 'jamiyat', isChanged: false },
  { order: 11, upper: 'K', lower: 'k', oldEquivalent: 'K k', exampleOld: 'kitob', exampleNew: 'kitob', isChanged: false },
  { order: 12, upper: 'L', lower: 'l', oldEquivalent: 'L l', exampleOld: 'lutf', exampleNew: 'lutf', isChanged: false },
  { order: 13, upper: 'M', lower: 'm', oldEquivalent: 'M m', exampleOld: 'ma’no', exampleNew: 'ma’no', isChanged: false },
  { order: 14, upper: 'N', lower: 'n', oldEquivalent: 'N n', exampleOld: 'nur', exampleNew: 'nur', isChanged: false },
  { order: 15, upper: 'O', lower: 'o', oldEquivalent: 'O o', exampleOld: 'olma', exampleNew: 'olma', isChanged: false },
  { order: 16, upper: 'Ö', lower: 'ö', oldEquivalent: 'O‘ o‘', exampleOld: 'o‘zbek', exampleNew: 'özbek', isChanged: true },
  { order: 17, upper: 'P', lower: 'p', oldEquivalent: 'P p', exampleOld: 'paxta', exampleNew: 'paxta', isChanged: false },
  { order: 18, upper: 'Q', lower: 'q', oldEquivalent: 'Q q', exampleOld: 'qalam', exampleNew: 'qalam', isChanged: false },
  { order: 19, upper: 'R', lower: 'r', oldEquivalent: 'R r', exampleOld: 'raqam', exampleNew: 'raqam', isChanged: false },
  { order: 20, upper: 'S', lower: 's', oldEquivalent: 'S s', exampleOld: 'salom', exampleNew: 'salom', isChanged: false },
  { order: 21, upper: 'Ş', lower: 'ş', oldEquivalent: 'Sh sh', exampleOld: 'shahar', exampleNew: 'şahar', isChanged: true },
  { order: 22, upper: 'Ç', lower: 'ç', oldEquivalent: 'Ch ch', exampleOld: 'choy', exampleNew: 'çoy', isChanged: true },
  { order: 23, upper: 'T', lower: 't', oldEquivalent: 'T t', exampleOld: 'tog‘', exampleNew: 'toğ', isChanged: false },
  { order: 24, upper: 'U', lower: 'u', oldEquivalent: 'U u', exampleOld: 'umid', exampleNew: 'umid', isChanged: false },
  { order: 25, upper: 'V', lower: 'v', oldEquivalent: 'V v', exampleOld: 'vatan', exampleNew: 'vatan', isChanged: false },
  { order: 26, upper: 'X', lower: 'x', oldEquivalent: 'X x', exampleOld: 'xabar', exampleNew: 'xabar', isChanged: false },
  { order: 27, upper: 'Y', lower: 'y', oldEquivalent: 'Y y', exampleOld: 'yangi', exampleNew: 'yangi', isChanged: false },
  { order: 28, upper: 'Z', lower: 'z', oldEquivalent: 'Z z', exampleOld: 'zamon', exampleNew: 'zamon', isChanged: false },
];

export interface SampleText {
  id: string;
  label: string;
  mode: ConversionMode;
  content: string;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: 'adabiyot',
    label: 'Adabiyot',
    mode: 'old-to-new',
    content:
      "O‘zbekiston — ko‘hna va navqiron diyor. Tong saharda Toshkent ko‘chalarida chiroqlar o‘chib, quyosh nurlari bog‘lar va tog‘lar uzra yog‘iladi. Yoshlar sho‘x qo‘shiqlar aytib, ma’naviy yuksalish sari intilishmoqda.",
  },
  {
    id: 'rasmiy',
    label: 'Rasmiy xat',
    mode: 'old-to-new',
    content:
      "Hurmatli hamkasblar! 2026-yil 21-oktyabrda qabul qilingan O‘RQ-1184-sonli Qonunga ko‘ra, tashkilotimizning barcha rasmiy hujjatlari va e’lonlari yangi o‘zbek lotin alifbosiga bosqichma-bosqich o‘tkaziladi. Qo‘shimcha ma’lumot uchun info@alifbo.uz manziliga murojaat qiling.",
  },
  {
    id: 'murakkab',
    label: 'Murakkab so‘zlar',
    mode: 'old-to-new',
    content:
      "She'r, mo'jiza, o'qituvchi, sog'liq, chorshanba, shoshilinch, Is'hoq, As'hob, tonggi shabada, ma'no va ta'lim, AQSh hamda O'zMU talabalari.",
  },
  {
    id: 'kirill',
    label: 'Kirill namunasi',
    mode: 'cyrillic-to-new',
    content:
      "Ўзбекистон Республикасининг янги лотин алифбосида ў, ғ, ш ва ч ҳарфлари ягона шаклга келтирилди. Чойхона, шаҳар, тоғ ва боғ сўзлари энди қисқа ва қулай ёзилади.",
  },
];

export interface RuleComparisonItem {
  category: string;
  oldForm: string;
  newForm: string;
  exampleOld: string;
  exampleNew: string;
  note: string;
}

export const RULE_COMPARISONS: RuleComparisonItem[] = [
  {
    category: 'Unli harf',
    oldForm: 'O‘ o‘',
    newForm: 'Ö ö',
    exampleOld: 'o‘zbek, ko‘cha, mo‘jiza',
    exampleNew: 'özbek, köça, möjiza',
    note: 'Tutuq belgisi bilan ajratiladigan harf yagona shaklga keltirildi.',
  },
  {
    category: 'Undosh harf',
    oldForm: 'G‘ g‘',
    newForm: 'Ğ ğ',
    exampleOld: 'g‘oya, bog‘, to‘g‘ri',
    exampleNew: 'ğoya, boğ, töğri',
    note: 'Apostrofsiz yagona Unicode harf sifatida kodlanadi.',
  },
  {
    category: 'Qo‘sh harf',
    oldForm: 'Sh sh',
    newForm: 'Ş ş',
    exampleOld: 'shahar, quyosh, ishonch',
    exampleNew: 'şahar, quyoş, işonç',
    note: 'Ikki belgili birikma o‘rniga bitta harf ishlatiladi.',
  },
  {
    category: 'Qo‘sh harf',
    oldForm: 'Ch ch',
    newForm: 'Ç ç',
    exampleOld: 'choy, tinch, kecha',
    exampleNew: 'çoy, tinç, keça',
    note: '«Bir tovush — bir harf» tamoyiliga moslashtirildi.',
  },
  {
    category: 'Harf birikmasi',
    oldForm: 'Ng ng',
    newForm: 'n + g',
    exampleOld: 'tong, keng, yangi',
    exampleNew: 'tong, keng, yangi',
    note: 'Alifbo ro‘yxatidan chiqarildi, ammo imloda avvalgidek yoziladi.',
  },
  {
    category: 'Tutuq belgisi',
    oldForm: '’ (tutuq)',
    newForm: '’ (o‘zgarishsiz)',
    exampleOld: 'ma’no, san’at, Is’hoq',
    exampleNew: 'ma’no, san’at, Is’hoq',
    note: 'Bo‘g‘in va tovushlarni ajratishdagi o‘rni to‘liq saqlanadi.',
  },
];
