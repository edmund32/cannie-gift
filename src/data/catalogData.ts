import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

export const WHATSAPP_NUMBER = "628999331910";

export function buildWhatsAppUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(
    message
  )}`;
}

const TIMESTAMP = "2026-09-04T00:00:00.000Z";

export const STATIC_CATEGORIES: Category[] = [
  {
    id: "fresh-flower",
    name: "Fresh Flower",
    description:
      "Rangkaian bunga asli segar pilihan yang dirangkai langsung di hari pengiriman.",
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "artificial-flower",
    name: "Artificial & Satin",
    description:
      "Rangkaian bunga artificial & satin premium yang awet dikenang selamanya.",
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "snack-gift",
    name: "Snack & Gift",
    description:
      "Kombinasi camilan favorit, coklat, dan boneka manis untuk momen perayaan.",
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "creative-bouquet",
    name: "Fruit & Creative",
    description:
      "Kreasi buket buah segar dan karakter unik yang mencuri perhatian.",
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
];

export const STATIC_PRODUCTS: Product[] = [
  {
    id: "celestial-blue-royalty",
    category_id: "artificial-flower",
    name: "Celestial Blue Royalty",
    description:
      "Rangkaian mawar biru pastel premium berpadu aksen bunga putih lembut dalam balutan wrapping biru silver elegan. Awet disimpan sebagai kenang-kenangan wisuda maupun pencapaian spesial.",
    price: 165000,
    image_url: "/bouquet/celestial-blue-royalty.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "golden-triumph-bouquet",
    category_id: "fresh-flower",
    name: "Golden Triumph Bouquet",
    description:
      "Harmoni mewah mawar merah dan putih segar, anthurium merah, gerbera kuning cerah, serta krisan pilihan dalam balutan wrapping coral pink bertepi emas untuk perayaan penuh kebanggaan.",
    price: 235000,
    image_url: "/bouquet/golden-triumph-bouquet.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "sunny-scholar-snack-bouquet",
    category_id: "snack-gift",
    name: "Sunny Scholar Snack Bouquet",
    description:
      "Buket wisuda meriah berisi boneka teddy bear bertoga kelulusan, coklat SilverQueen, Ferrero Rocher, Pocky, dan aneka camilan favorit dalam balutan wrapping oranye ceria.",
    price: 185000,
    image_url: "/bouquet/sunny-scholar-snack-bouquet.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "pastel-serenity-bouquet",
    category_id: "fresh-flower",
    name: "Pastel Serenity Bouquet",
    description:
      "Perpaduan manis mawar pink lembut, krisan putih mekar, dan taburan aster segar dengan wrapping mint-aqua pastel yang menenangkan. Cocok untuk hadiah ulang tahun orang tersayang.",
    price: 195000,
    image_url: "/bouquet/pastel-serenity-bouquet.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "graceful-stargazer-lily",
    category_id: "fresh-flower",
    name: "Graceful Stargazer Lily",
    description:
      "Keanggunan bunga lily Stargazer merah muda beraroma harum alami bersama kuncup segar dan bunga aster putih dalam balutan kertas wrapping blush pink yang lembut.",
    price: 175000,
    image_url: "/bouquet/graceful-stargazer-lily.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "lavender-dream-dome",
    category_id: "artificial-flower",
    name: "Lavender Dream Dome",
    description:
      "Rangkaian model dome bulat bervolume dengan lily merah muda, mawar artificial, dan aksen ulir ungu menggemaskan yang tampil manis untuk hadiah kelulusan atau apresiasi.",
    price: 155000,
    image_url: "/bouquet/lavender-dream-dome.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "sweet-strawberry-romance",
    category_id: "creative-bouquet",
    name: "Sweet Strawberry Romance",
    description:
      "Buket buah stroberi segar pilihan yang dikemas rapi dan higienis, dikelilingi rimbunnya bunga aster putih segar dengan wrapping pink motif kotak-kotak yang romantis.",
    price: 190000,
    image_url: "/bouquet/sweet-strawberry-romance.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "cheerful-corn-squad",
    category_id: "creative-bouquet",
    name: "Cheerful Corn Squad",
    description:
      "Kreasi buket unik berisi karakter jagung manis berwajah ekspresif lengkap dengan kepang rambut berpita biru dongker dan aksen mawar biru, hadiah kreatif yang dijamin berkesan.",
    price: 160000,
    image_url: "/bouquet/cheerful-corn-squad.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "velvet-passion-bouquet",
    category_id: "fresh-flower",
    name: "Velvet Passion Bouquet",
    description:
      "Komposisi mawar merah beludru sebagai pusat perhatian, dipadukan gerbera pink lembut, krisan hangat, dan aster putih dalam balutan wrapping abu-abu modern.",
    price: 180000,
    image_url: "/bouquet/velvet-passion-bouquet.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
  {
    id: "peach-horizon-anthurium",
    category_id: "fresh-flower",
    name: "Peach Horizon Anthurium",
    description:
      "Sentuhan artistik anthurium merah eksotis berpadu gerbera peach pastel, krisan ungu lembut, dan pita biru es yang memancarkan ketulusan serta kedamaian.",
    price: 210000,
    image_url: "/bouquet/peach-horizon-anthurium.jpeg",
    is_active: true,
    created_at: TIMESTAMP,
    updated_at: TIMESTAMP,
  },
];

export const SIGNATURE_PRODUCT_IDS = [
  "celestial-blue-royalty",
  "golden-triumph-bouquet",
  "sunny-scholar-snack-bouquet",
];

export type HeroMomentPhoto = {
  src: string;
  alt: string;
  objectPosition?: string;
};

// Dokumentasi asli momen kehadiran & kelas merangkai bunga Cannie Gift di berbagai event (folder public/moment/).
// Seluruh foto ditampilkan dalam rasio portrait 3:4 dengan titik fokus (objectPosition) yang pas pada subjek.
export const HERO_MOMENT_IMAGES: HeroMomentPhoto[] = [
  {
    src: "/moment/DSC03419.JPG",
    alt: "Tim Cannie Gift memandu sesi merangkai bunga segar di acara workshop",
    objectPosition: "50% 35%",
  },
  {
    src: "/moment/IMG_3492.jpg",
    alt: "Dua peserta workshop tersenyum memegang hasil buket bunga Cannie Gift",
    objectPosition: "50% 75%",
  },
  {
    src: "/moment/DSC03510.JPG",
    alt: "Keceriaan peserta merangkai bunga segar bersama Cannie Gift",
    objectPosition: "65% 35%",
  },
  {
    src: "/moment/IMG_3446.jpg",
    alt: "Peserta workshop fokus menyiapkan kertas wrapping buket bunga",
    objectPosition: "50% 45%",
  },
  {
    src: "/moment/DSC03506.JPG",
    alt: "Momen hangat ibu dan anak memotong tangkai bunga bersama di workshop",
    objectPosition: "42% 35%",
  },
  {
    src: "/moment/DSC03428.JPG",
    alt: "Suasana kelas merangkai buket bunga Cannie Gift bersama peserta",
    objectPosition: "72% 35%",
  },
  {
    src: "/moment/IMG_3574.jpg",
    alt: "Foto bersama peserta event memamerkan buket bunga hasil karya sendiri",
    objectPosition: "45% 65%",
  },
  {
    src: "/moment/DSC03562.JPG",
    alt: "Barisan peserta event menata kertas wrapping dan rangkaian bunga",
    objectPosition: "52% 35%",
  },
  {
    src: "/moment/DSC03570.JPG",
    alt: "Peserta lintas usia menikmati kegiatan merangkai buket di area terbuka",
    objectPosition: "32% 35%",
  },
];

export function getStaticProducts(): Product[] {
  return STATIC_PRODUCTS.filter((product) => product.is_active);
}

export function getStaticProductById(id: string): Product | null {
  return STATIC_PRODUCTS.find((product) => product.id === id) ?? null;
}

export function getStaticCategories(): Category[] {
  return STATIC_CATEGORIES;
}
