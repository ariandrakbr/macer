import { Product } from '../types';

export const FREE_SHIPPING_THRESHOLD = 450000;
export const EXTRA_PACKING_FEE = 5000;

export const WHATSAPP_NUMBER = '6285172062023';
export const WHATSAPP_ORDER_URL =
  'https://wa.me/6285172062023?text=Halo+saya+.......+ingin+memesan&utm_source=chatgpt.com';
export const SHOPEE_STORE_URL = 'https://shopee.co.id/tucsz2solb';
export const SHOPEE_LOGO_URL = '/assets/aistudio/Shopee_logo.svg_322bdd79.webp';

export function buildWhatsAppCheckoutUrl(summaryText: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`;
}

export const SHIPPING_INFO = {
  weekdays: 'Senin – Sabtu: Pesanan sebelum pukul 15.00 WIB akan dikirim di hari yang sama.',
  holidays: 'Minggu & Tanggal Merah: Libur pengiriman (pesanan diproses di hari kerja berikutnya).',
  packingNote: 'Tambahkan ekstra packing untuk keamanan pengiriman.',
  unboxingNote: 'Wajib video unboxing untuk komplain kesalahan varian atau kerusakan.',
};

export function formatRupiah(amount: number): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `Rp ${formatted}`;
}

export const PRODUCTS: Product[] = [
  {
    id: 'macer-blue-haven',
    title: 'Macer Blue Haven Extrait de Parfum 30ml',
    shortName: 'BLUE HAVEN',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'gentleman',
    craftedFor: 'The Modern Gentleman',
    family: 'Fresh Green Woody',
    price: 189000,
    soldOut: false,
    image: '/src/assets/images/macer_blue_haven_packshot_1798034637261.jpg',
    boxImage: '/src/assets/images/box_theme_blue_haven_1798052551316.jpg',
    moodImage: '/src/assets/images/mood_blue_haven_1798044438522.jpg',
    moodCaption: 'Laut tropis, citrus segar, daun hijau, kelapa creamy & kayu kering',
    detailCardImage: '/assets/aistudio/image_2bab85bd.png',
    summary:
      'Kesegaran laut dan alam tropis yang santai namun elegan dengan sentuhan citrus, aromatic, creamy coconut, serta akhir woody musk bersih.',
    fullDescription:
      'BLUE HAVEN menghadirkan kesegaran tanpa batas yang terinspirasi dari birunya laut dan ketenangan alam tropis. Dibuka dengan percikan citrus, buah-buahan segar, dan nuansa hijau yang menyegarkan, aroma ini berkembang menjadi sentuhan aromatic yang elegan dengan kelembutan creamy coconut. Di akhir, woody, musk, dan powdery meninggalkan jejak yang bersih, halus, dan berkelas. Pilihan ideal bagi pria/wanita yang menginginkan aroma bersih dan berenergi di awal, lalu berubah menjadi jejak aroma yang halus tanpa terasa berlebihan.',
    persona: 'Pria/wanita aktif, santai, dan modern',
    notes: {
      top: 'Citrus, Fresh, Fruity, Green',
      middle: 'Aromatic, Coconut',
      base: 'Woody, Musky, Powdery',
    },
    batchCode: '240526',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/41182409351',
  },
  {
    id: 'macer-marine-noir',
    title: 'Macer Marine Noir Extrait de Parfum 30ml',
    shortName: 'MARINE NOIR',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'woman',
    craftedFor: 'The Modern Woman',
    family: 'Fresh Aquatic Floral',
    price: 189000,
    soldOut: false,
    image: '/src/assets/images/macer_marine_noir_packshot_1798034637272.jpg',
    boxImage: '/src/assets/images/box_theme_marine_noir_1798052550047.jpg',
    moodImage: '/src/assets/images/mood_marine_noir_1798044437313.jpg',
    moodCaption: 'Ombak laut tenang, bunga putih & kuning, buah segar & vanilla',
    detailCardImage: '/assets/aistudio/image_62b62348.png',
    summary:
      'Keindahan laut dalam balutan kelembutan white & yellow floral, vanilla, dan musk bersih yang terasa tenang dan effortlessly elegant.',
    fullDescription:
      'MARINE NOIR menangkap keindahan laut dalam balutan kelembutan bunga dan musk. Dibuka oleh kesegaran fruity dan aquatic yang ringan, aroma ini berkembang menjadi rangkaian white floral dan yellow floral yang anggun, sebelum menetap pada sentuhan vanilla, musk, powdery, dan woody yang lembut di kulit. Hasilnya adalah parfum yang bersih, elegan, dan memancarkan kemewahan yang tenang—seperti aroma kulit bersih yang dipadukan dengan hembusan angin laut dan bunga-bunga yang baru mekar.',
    persona: 'Wanita modern, bersih, dan menenangkan',
    notes: {
      top: 'Fruity, Aquatic',
      middle: 'Yellow Floral, White Floral, Floral',
      base: 'Sweet, Vanilla, Musky, Powdery, Woody',
    },
    batchCode: '240525',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/48813720175',
  },
  {
    id: 'macer-amber-intense',
    title: 'Macer Amber Intense Extrait de Parfum 30ml',
    shortName: 'AMBER INTENSE',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'gentleman',
    craftedFor: 'The Modern Gentleman',
    family: 'Warm Spicy Oud Amber',
    price: 199000,
    soldOut: false,
    image: '/src/assets/images/macer_amber_intense_packshot_1798034637473.jpg',
    boxImage: '/src/assets/images/box_theme_amber_intense_1798052553360.jpg',
    moodImage: '/src/assets/images/mood_amber_intense_1798044437523.jpg',
    moodCaption: 'Resin amber hangat, kayu oud, lada hitam, kapulaga & rempah',
    detailCardImage: '/assets/aistudio/image_5af0f8f4.png',
    summary:
      'Karakter paling berani dan berwibawa—perpaduan rempah hangat, kekayaan oud, amber, dan kedalaman woody yang eksklusif.',
    fullDescription:
      'AMBER INTENSE adalah interpretasi modern dari kemewahan yang tenang. Diawali percikan citrus dan fresh spicy yang memberikan energi, aroma ini berkembang menjadi perpaduan aromatic dan rempah hangat yang elegan. Pada akhirnya, woody, amber, musk, oud, dan sentuhan earthy berpadu menciptakan jejak aroma yang dalam, hangat, dan penuh karakter. Cocok untuk mereka yang ingin dikenang karena kehadiran yang berwibawa, bukan kemewahan yang dipertontonkan.',
    persona: 'Pria dominan, berwibawa, dan misterius',
    notes: {
      top: 'Citrus, Fresh Spicy',
      middle: 'Aromatic, Soft Spicy, Warm Spicy',
      base: 'Woody, Amber, Musky, Oud, Earthy',
    },
    batchCode: '240527',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/43432398666',
  },
  {
    id: 'macer-amber-wood',
    title: 'Macer Amber Wood Extrait de Parfum 30ml',
    shortName: 'AMBER WOOD',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'gentleman',
    craftedFor: 'The Modern Gentleman',
    family: 'Woody Leather Aromatic',
    price: 195000,
    soldOut: false,
    image: '/src/assets/images/macer_amber_wood_packshot_1798034637536.jpg',
    boxImage: '/src/assets/images/box_theme_amber_wood_1798052554383.jpg',
    moodImage: '/src/assets/images/mood_amber_wood_1798044438184.jpg',
    moodCaption: 'Blackcurrant, bergamot, rhubarb, vetiver, nilam & sentuhan kulit',
    detailCardImage: '/assets/aistudio/image_04a0b870.png',
    summary:
      'Harmoni bergamot, pepper, patchouli, dan vetiver di atas fondasi hangat musk, amber, serta leather yang matang dan tegas.',
    fullDescription:
      'AMBER WOOD adalah perpaduan harmonis antara kesegaran citrus, rempah yang elegan, dan kedalaman kayu yang berkelas. Bergamot, pepper, rhubarb, dan blackcurrant membuka aroma dengan karakter segar dan modern. Patchouli serta vetiver membangun fondasi yang kaya dan maskulin, sebelum musk, amber, dan leather menciptakan jejak aroma yang hangat, berwibawa, dan tahan lama. Signature scent ideal bagi pria yang tenang, berkelas, dan memiliki kehadiran yang meyakinkan.',
    persona: 'Pria matang, tegas, dan berkelas',
    notes: {
      top: 'Bergamot, Pepper, Rhubarb, Blackcurrant',
      middle: 'Patchouli, Vetiver',
      base: 'Musk, Amber, Leather',
    },
    batchCode: '240528',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/55463648744',
  },
  {
    id: 'macer-royal-avant',
    title: 'Macer Royal Avant Extrait de Parfum 30ml',
    shortName: 'ROYAL AVANT',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'gentleman',
    craftedFor: 'The Modern Gentleman',
    family: 'Fruity Woody Chypre',
    price: 199000,
    soldOut: false,
    image: '/src/assets/images/macer_royal_avant_packshot_1798034638836.jpg',
    boxImage: '/src/assets/images/box_theme_royal_avant_1798052553166.jpg',
    moodImage: '/src/assets/images/mood_royal_avant_1798044439903.jpg',
    moodCaption: 'Nanas, apel, blackcurrant, kayu birch, mawar, melati & oak moss',
    detailCardImage: '/assets/aistudio/image_e73cdb3c.png',
    summary:
      'Ikon kemewahan modern yang memadukan pineapple, black currant, birch, dan jasmine Maroko di atas dry-down oak moss serta ambergris.',
    fullDescription:
      'ROYAL AVANT adalah representasi keanggunan modern yang memadukan kesegaran buah dengan kedalaman kayu dan musk. Dibuka oleh pineapple, black currant, bergamot, dan apple yang segar serta berkelas, aroma ini berkembang menuju jantung birch, patchouli, jasmine Maroko, dan rose yang kaya karakter. Di akhir, musk, oak moss, ambergris, dan vanilla membentuk jejak aroma powerful tanpa agresif, mewah tanpa berlebihan, dan mudah dikenali sebagai signature scent.',
    persona: 'Pria sukses, karismatik, dan elegan',
    notes: {
      top: 'Pineapple, Black Currant, Bergamot, Apple',
      middle: 'Birch, Patchouli, Moroccan Jasmine, Rose',
      base: 'Musk, Oak Moss, Ambergris, Vanilla',
    },
    batchCode: '240529',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/42632417285',
  },
  {
    id: 'macer-ambre-gold',
    title: 'Macer Ambre Gold Extrait de Parfum 30ml',
    shortName: 'AMBRE GOLD',
    concentration: 'Extrait de Parfum',
    size: '30ml',
    category: 'woman',
    craftedFor: 'The Modern Woman',
    family: 'Marine Amber Floral',
    price: 195000,
    soldOut: false,
    image: '/src/assets/images/macer_ambre_gold_packshot_1798034637185.jpg',
    boxImage: '/src/assets/images/box_theme_ambre_gold_1798052554332.jpg',
    moodImage: '/src/assets/images/mood_ambre_gold_1798044438818.jpg',
    moodCaption: 'Senja pesisir emas, jeruk citrus, garam laut, bunga neroli & amber',
    detailCardImage: '/assets/aistudio/image_4215d4f1.png',
    summary:
      'Harmoni kesegaran laut, salty white floral, dan kehangatan vanilla amber balsamic yang memikat untuk siang maupun malam hari.',
    fullDescription:
      'AMBRE GOLD menghadirkan harmoni antara kesegaran laut dan kehangatan amber yang elegan. Dibuka dengan semburan citrus yang bercahaya, diperkaya sentuhan marine dan fresh spicy yang membangkitkan energi. Di bagian tengah, white floral berpadu dengan salty accord menciptakan kesan bersih, lembut, dan modern. Saat mengering di kulit, vanilla, amber, woody, dan balsamic meninggalkan jejak aroma yang hangat, mewah, sensual, serta cocok digunakan siang maupun malam hari.',
    persona: 'Wanita anggun dengan kemewahan yang hangat',
    notes: {
      top: 'Citrus, Fresh Spicy, Marine',
      middle: 'Salty, White Floral',
      base: 'Vanilla, Woody, Amber, Powdery, Balsamic',
    },
    batchCode: '240524',
    madeIn: 'Indonesia',
    shopeeUrl: 'https://shopee.co.id/tucsz2solb/43382434771',
  },
];
