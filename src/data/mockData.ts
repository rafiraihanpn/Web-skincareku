import { Product, BundleProduct, ReviewItem, Order, QuizState } from '../types';

export const formatRupiah = (number: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number).replace('Rp', 'Rp ');
};

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Radiance Revival Niacinamide 10% Serum',
    size: '30ml',
    category: 'serum',
    concern: 'Flek Hitam & Kusam',
    skinType: 'Berminyak, Kombinasi, Normal',
    activeIngredients: '10% Niacinamide + Ceramide Complex + Alpha Arbutin',
    price: 129000,
    originalPrice: 159000,
    discountPercent: 19,
    bpomNo: 'BPOM NA18211902231',
    rating: 4.9,
    reviewsCount: 1240,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGyIX_OzxEFV4Rx67Nh5rrNpVZ5pePdXVl3EfVzsv9IaCdE_ReThaL8o_Y4BGQTFxI-CtP-_tquigOdBpLZgG36QmlZ6qLV6SYkncH3zYK1qykfI07Ci99X7BNQlQIvYfVVioLSSD1EKIszkns8GUD7-oAQdMfVY66Jq4USsg78wqstxuLFaNiJ3Lrsz70twNHcSXghs62rMOI2H0VyEcy9eXmd5AfnF_Ne5hybDfe3v-AcZj4O0Oa',
    altText: 'Botol serum Radiance Revival 10% Niacinamide di atas batu travertine alami dengan pencahayaan hangat.',
    badge: 'Best Seller',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Menghambat transfer melanosit untuk memudarkan noda PIH tanpa sensasi perih.',
    amOrPm: 'both',
    description: 'Mencerahkan noda hitam membandel, memudarkan bekas jerawat, dan meratakan tekstur rona wajah dalam 14 hari pemakaian rutin.',
    keyBenefits: ['Menyamarkan noda hitam bekas jerawat', 'Memperkuat skin barrier', 'Mengecilkan tampilan pori-pori']
  },
  {
    id: 'prod-2',
    name: 'Ceramide Barrier Recovery Gel 50g',
    size: '50g',
    category: 'moisturizer',
    concern: 'Barrier Rusak & Kemerahan',
    skinType: 'Sensitif, Kering, Kombinasi',
    activeIngredients: '5X Ceramide + Centella Asiatica + Marine Algae',
    price: 118000,
    originalPrice: 158000,
    discountPercent: 25,
    bpomNo: 'BPOM NA18220108342',
    rating: 5.0,
    reviewsCount: 890,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuC7nz6lI3qRn5HpuVvTCQaT3uL5ut6A1ltKjF8sepK1QNtxiJZzVDL6IDLr3JGA8gM3wzywzgI5gVTjBAjyYAuKYK3ZzQ-5z83tyVeI79ZkvCt6YGcEwIhFPeHwxt8o67hYHBrj20hca-TqLKHrIJi4-UqKM14ub3ZadnS6FtXTqxcmJg2xB6kB4BjSiGu_objjrGHCr1DwXkIZt2BqqeYnCYhKxqSTSdFVad1sTWr7C585aBo3cW',
    altText: 'Jar kaca frosted Ceramide Barrier Recovery Gel dengan tekstur gel menenangkan dan daun mint.',
    badge: 'Barrier Hero',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Kunci kelembapan 48 jam & pulihkan skin barrier yang terkelupas atau iritasi.',
    amOrPm: 'both',
    isFlashSale: true,
    stockLeft: 8,
    stockPercentage: 88,
    stockStatusText: 'Tersisa Sedikit',
    description: 'Kunci hidrasi hingga 48 jam dengan 5 varian ceramide bio-identik dan ekstrak Centella murni tanpa rasa lengket.',
    keyBenefits: ['Mengurangi kemerahan dan perih', 'Memperbaiki skin barrier yang rusak', 'Memberikan efek dewy glow alami']
  },
  {
    id: 'prod-3',
    name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    concern: 'Perlindungan UV & Kusam',
    skinType: 'Semua Jenis Kulit, Berminyak, Sensitif',
    activeIngredients: 'Chemical + Physical Hybrid UV Filters, Hyaluronic Acid, Cica',
    price: 92000,
    originalPrice: 115000,
    discountPercent: 20,
    bpomNo: 'BPOM NA18221700419',
    rating: 4.9,
    reviewsCount: 2400,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep',
    altText: 'Tube sunscreen minimalis SPF 50+ dengan formula watery ringan tanpa whitecast di atas pasir halus.',
    badge: 'Top Sunscreen',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Non-comedogenic, nol white-cast, melindungi dari hiperpigmentasi UV dan sinar biru.',
    amOrPm: 'am',
    isFlashSale: true,
    stockLeft: 19,
    stockPercentage: 65,
    stockStatusText: 'Terjual Cepat',
    description: 'Tabir surya berbasis air dengan tekstur seringan esensi, cepat meresap tanpa efek kusam atau pedih di mata.',
    keyBenefits: ['Nol whitecast dan bebas lengket', 'Perlindungan maksimal SPF 50+ PA++++', 'Wudhu-friendly mudah dibilas']
  },
  {
    id: 'prod-4',
    name: 'Salicylic Acid 2% BHA Clarifying Serum',
    size: '30ml',
    category: 'serum',
    concern: 'Berjerawat & Pori-Pori',
    skinType: 'Berminyak, Berjerawat, Pori Besar',
    activeIngredients: '2% Encapsulated Salicylic Acid + Tea Tree Hydrosol + Zinc PCA',
    price: 104000,
    originalPrice: 149000,
    discountPercent: 30,
    bpomNo: 'BPOM NA18210103491',
    rating: 4.8,
    reviewsCount: 940,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAc9d9ZfgwPDgGapfRb6z8Nm5FoWDk_0zj7s3Cd6Lb2eJUzAYdaeziT2TCaWWjT9kk2dfzljg1soBLV3qB8mK5i9krf_Y-VUJnLSQoubildDZ7dmVPbGrG4VFGIjCoNoS2GcxPrHhLeKeyHyD-nLvl65gi0F4v9xsfeSh9hjIjaZyV6pU0uRxqJ-oFEfg541JE9imZvu4GCv1loy-COYHhg1_UuFIzD7MV-IRWl3amu39jds3FVGhd1',
    altText: 'Serum botol kaca hijau tua dengan pipet tetes eksfoliasi lembut BHA untuk jerawat.',
    badge: 'Acne Fighter',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Eksfoliasi lembut dinding pori dan mengontrol minyak berlebih tanpa mengeringkan.',
    amOrPm: 'pm',
    isFlashSale: true,
    stockLeft: 5,
    stockPercentage: 94,
    stockStatusText: 'Segera Habis!',
    description: 'Eksfoliasi pori lembut dengan teknologi enkapsulasi time-release sehingga aman untuk kulit sensitif dan meredakan jerawat dalam 3 hari.',
    keyBenefits: ['Membersihkan komedo dan sebum', 'Meredakan jerawat aktif', 'Menghaluskan tekstur kulit kasar']
  },
  {
    id: 'prod-7',
    name: 'Bakuchiol & Peptide Firming Night Cream',
    size: '50ml',
    category: 'moisturizer',
    concern: 'Garis Halus & Anti-Aging',
    skinType: 'Semua Jenis Kulit, Matang, Sensitif',
    activeIngredients: '1% Bakuchiol + Multi-Peptide Complex + Squalane',
    price: 135000,
    originalPrice: 175000,
    discountPercent: 23,
    bpomNo: 'BPOM NA18222000301',
    rating: 4.9,
    reviewsCount: 620,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlunNNOp_pgt9JmOA6ZlzrZDWfLN5sipOeUGZABIrgD1XoFjCJn3dN7LkmO72CBvh_FwicdB2GCvQaLe0b4OPZ13iOyTllwpSJWAr9z99n0Oua0LOQ51uBB-ukERzfL3lkJbuSibNjoEB7wZFvEc1bqDo7Ru9qCiUQJEF-JEOz7BCT9hGjIsn2CZZyej_lk3jKGEQpPA4xLu5pVENWl2nxIX2aUfGNV7pYnSRjSYqmKmpur23CwOo4',
    altText: 'Krim malam mewah Bakuchiol dan Peptide dalam jar keramik dengan aksen botanikal emas.',
    badge: 'Anti-Aging Alami',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Alternatif Retinol alami tanpa iritasi, merangsang sintesis kolagen saat tidur.',
    amOrPm: 'pm',
    description: 'Alternatif retinol alami aman bumil dan busui. Membantu regenerasi kolagen, menyamarkan kerutan halus, dan mengencangkan elastisitas kulit semalaman.',
    keyBenefits: ['Aman untuk ibu hamil & menyusui', 'Mengencangkan dan mengenyalkan kulit', 'Mengurangi garis halus ekspresi']
  },
  {
    id: 'prod-10',
    name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    concern: 'Sensitif & Kemerahan',
    skinType: 'Sensitif, Berjerawat, Berminyak',
    activeIngredients: '100% Non-Nano Zinc Oxide + Madecassoside + Heartleaf',
    price: 98000,
    originalPrice: 125000,
    discountPercent: 21,
    bpomNo: 'BPOM NA18221700582',
    rating: 4.9,
    reviewsCount: 1420,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    altText: 'Tube Cica Calming Mineral Sunscreen SPF 50+ untuk kulit sensitif dan mudah kemerahan.',
    badge: 'Kulit Sensitif',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Formula physical sunscreen non-nano murni menenangkan kulit iritasi tanpa menyumbat pori.',
    amOrPm: 'am',
    description: 'Physical sunscreen dengan 100% non-nano Zinc Oxide dan Cica murni. Melindungi dari sinar matahari sambil menenangkan kulit kemerahan dan berjerawat.',
    keyBenefits: ['100% mineral non-nano ramah kulit sensitif', 'Menenangkan kemerahan dan jerawat', 'Matte velvet finish tanpa rasa greasy']
  }
];

export const BUNDLE_PRODUCTS: BundleProduct[] = [
  {
    id: 'bundle-1',
    name: 'Paket Glowing Glass Skin',
    subtitle: 'Langkah 1 • 2 • 3',
    description: 'Niacinamide Serum + Ceramide Recovery Gel + Hybrid Sunscreen. Efektif mencerahkan, menyamarkan pori, dan memberi kilau dewy alami terlindungi.',
    steps: ['1. Nutrisi Serum', '2. Kunci Kelembapan', '3. Proteksi Sunscreen'],
    price: 289000,
    originalPrice: 382000,
    saveAmount: 93000,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAih3_CwJZz5jKp0ngkrxvE7uWtTfVZ18ry2sUzME-kHSfONxZefJiju8pMCce5zHRr-lrIRfsaeCUvPHFmMjlkWPkFhZKSrR2P_jT_7BfBYYTVakHKKn-HbZ2egv24Anb8lor9lX9A6X4YJLbFcgYs5m_QEb6iNQnK2yHtiyOQeorHfhsKXoUbbkSXqASvuOUr2lA6Zu5qyFnVPNKTvt4DmUMffstfudbV-yORD1OlACfHeJnOAHqz',
    badgeColor: 'bg-primary text-on-primary',
    includedProductIds: ['prod-1', 'prod-2', 'prod-3']
  },
  {
    id: 'bundle-2',
    name: 'Paket Acne & Barrier Defense',
    subtitle: 'Langkah 1 • 2',
    description: 'BHA Clarifying Serum + Ceramide Recovery Gel. Meredakan jerawat aktif dalam 3 hari, membersihkan pori, dan memperkuat skin barrier.',
    steps: ['1. Eksfoliasi BHA', '2. Pulihkan Barrier'],
    price: 198000,
    originalPrice: 267000,
    saveAmount: 69000,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBWvstH_YOo_OcT15jnBALbaL9c9foCu2V2iheMv6ccTCo4QAo0OjX6OjCcFdOlchG4FCX7_hla1Lae_lqT-SwRbEKt-eVZGrs8jAkiCOtVG3kVY86o5xdtHk0Aa-p53QsmWF-2EnMTM4ncJRMaC9kbQxb1RNnZsv-kQIn91ByGxe8N0BoOHHZQvKBRpKB3nwv2ZXNcAQRzyyGcNC1766dbFKzdPNwt_tb-ypOfati_iRF5vRZT9Pe',
    badgeColor: 'bg-secondary text-on-secondary',
    includedProductIds: ['prod-4', 'prod-2']
  }
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Nadira Anindya',
    location: 'Verified Buyer • Jakarta Selatan',
    rating: 5,
    durationBadge: 'Hasil pemakaian 14 hari',
    comment: 'Kulitku tadinya gampang merah dan perih kalau kena matahari. Semenjak rutin pakai Ceramide Barrier Cream & Sunscreen Skincareku, kemerahan hilang total dan makeup jadi nempel seharian!',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL00jgCXWgg3ibAh_L-pylDqQJzW_Qm_jx-ykbK2WQpEgxXSAEYmx767VrwmYrtdl9CPhqTdaLCGHgpDrLsceeitp0Xgn68W3qsaLI9D95rjpEfkHs_A571Sf0QrIAlobglBeukPfGg2tYsuirR5G1t0VDSC92mJiwuJ18yLn66pebYhAHk_cSJDgS2-C7r1F0ad4AdxTZBrpbzJldDquDsy6KLyJ6cNiD_w315sniOTpiOg5KHI5m',
    verified: true
  },
  {
    id: 'rev-2',
    name: 'Rania Safitri',
    location: 'Verified Buyer • Surabaya',
    rating: 5,
    durationBadge: 'Hasil pemakaian 21 hari',
    comment: 'Serum Niacinamide-nya juara banget! Bekas jerawat PIH hitam yang udah berbulan-bulan membandel akhirnya samar. Teksturnya ringan banget, gak lengket sama sekali untuk iklim lembap.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBDcQEsxDHE0vhjtIWcgKPy9YIK0wrLHHrl3VC9Hc7Deoy3Lx9tXK4vjHPngcdmFxcgSKa6zoqQn9qHy0a0fWCIdD1FWO2-q41I45ndZNFxXchsL_25vbLBjNEo26b_8lx_txOfivy0xezQS-ccApY9fMw_RwWst0he088QxqfzE882-wcjh-uT17RTbqqPOWLZFDAlLTQvBX7WSQuN5oXfZLhD74Knwj536C7suGGjgtS5BMfcOBEZ',
    verified: true
  },
  {
    id: 'rev-3',
    name: 'Fathia Ramadhani',
    location: 'Verified Buyer • Bandung',
    rating: 5,
    durationBadge: 'Hasil pemakaian 7 hari',
    comment: 'Sunscreen terbaik yang pernah kucoba. Beneran gak ada whitecast, gak pedih di mata, dan waktu wudhu gampang dibilas. Sertifikasi Halal & BPOM bikin makin tenang pakai tiap hari.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3iMG8KdWtBnNCo8DIkNiLsUZboSfUPetfDUYV1RnnjCGGeealtISB9bNGiazb8wxF9wVnsUckn92eOAdRLNkCkkXFvywIX8U3tExnpyF7kjRTGL3x73SRraYpHgR7reLGeDqCHUObU3-TTeNCBGPJD3oH0TrgbESffqpIhJMm7DyiGEK1PiRqDMWt_RWkWu88UfOaJ9b_QEG7iXjIMPE6AhTiGh0iPIIB-Kaj5dLR--mrGY4r-9Qu',
    verified: true
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '#SKC-20241024-0891',
    date: '24 Okt 2024',
    time: '14:28 WIB',
    customerName: 'Amanda Putri',
    location: 'Jakarta Selatan',
    phone: '+62 812-9844-1290',
    itemsSummary: 'Radiance Revival Serum 10% + 2 item lainnya (Cleanser, Mist)',
    itemCount: 3,
    items: [
      {
        productId: 'prod-1',
        name: 'Radiance Revival Niacinamide 10%',
        size: '30ml',
        price: 129000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAUOSRqfZuU7SDbRtdzeOAkC83horhnLbvZYkJgXDRKJ2uFgwzeMmhxzcebXDK_I-3YX8pk8Af4aIEo09-oru_jqxjrQVBRCUIgQzRKu8yzZa21PhAw8MGc8dZO-sN-HsksPrh3QvPD1t86OUxT55mheq5TYB6wtsC3xPZPVHl7eRbfTOFfZ_vwB4pGKLGe61Zxr7heLCAk-v3vT2DYPxwPqdrbWkMwyyVo_iSha4WumNXuUnzhWYVr'
      },
      {
        productId: 'prod-2',
        name: 'Ceramide Barrier Recovery Gel',
        size: '50g',
        price: 118000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA5c8RfhalM5OJMnZ2DfOZOHpQa-y115FK35baqAxB7nuJf5M1axabG3QFCQy56b3mFPVNgzME3EAGGBe3bFtFV16uNOg3CrxENT6ypQLnX2K5FAgDaJe1b2buP-H6LXaG2MIn7Usjk7s3btcX7roV7linF4mxsi-IDRCirkt1JqmMxk9ZSu0gu15QEKc6yI9bqKIbrvsjDQG-Jg2iyAwPzlt_p7z_3zHk5kbtnG890v17_SzYYItJs'
      },
      {
        productId: 'prod-3',
        name: 'Watery UV Hybrid Sunscreen SPF 50+',
        size: '40ml',
        price: 92000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBfkpZ-9vwjGD-aUG9CPi1Ktt4brqHhVP3Y4Nb977xU8P7AtvXc_zgbrhRG26xin9KdiHu6X2RE_xhNjYIaUakLtER1BudoFvFwyvgkX2hMZ2BVMdJ_AvRNmY5z1BMnyVvzz3RhKxPZmKswBGKwbP_ZcyTu8taJBv7SOZAx2BIJfGHf61oIyBMv-xgY4BnZtGBkya1kk8RVFGh0UkooKweSIUDleXBshR2IzIwjEvLsVu5QnkbM5PEU'
      }
    ],
    total: 315000,
    paymentMethod: 'QRIS Instant',
    paymentStatus: 'Lunas',
    orderStatus: 'Perlu Dikirim',
    courier: 'J&T Express (Reguler)',
    serviceType: 'Reguler',
    trackingNo: undefined,
    shippingAddress: 'Jl. Senopati No. 42, RT 04 / RW 02, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
    courierNotes: 'Titipkan ke satpam cluster / pagar hitam',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL8VWPj8dy23orrU_lxrOs9REEu0pLE94J03hl4ERuRB-6_1kvUBHorE-eTx8rQDowR3VP9CtJ4Hu2KBY--_p49ZvKJlGnpX4RhpLjrSAXr3SSI6qhieqhwVIlQrTylepB8Vv4goTtdiqMMyzSjoaeujXFTidgStNZHkQUVC-ACKY0dPVLvmH_ATMcXYP09gVNPrTIxglUQ6-sQiYbQg738ca-X6bw-dkteLlVbb_-o2bPVeo39kZS'
  },
  {
    id: '#SKC-20241024-0888',
    date: '24 Okt 2024',
    time: '11:15 WIB',
    customerName: 'Bambang Setyawan',
    location: 'Surabaya, Jawa Timur',
    phone: '+62 821-4401-9877',
    itemsSummary: 'Ceramide Barrier Glow Cream 1 botol (50ml)',
    itemCount: 1,
    items: [
      {
        productId: 'prod-2',
        name: 'Ceramide Barrier Glow Cream',
        size: '50ml',
        price: 225000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCRPHmNHILvhedINPnsb3t0jPa8P7OX7qmJ5mFFX3kSaIEijGKtELarB3tjZIOFHzKPp1UB6KH15WtJPdC2YZWKhOvVL8Pbld5x1RkEevfI431vwrJGQ8DMKg1oLck8hhA6s8cIbTRmUMof4oTglY0P2pFJUYJ95WD3qNiNoD21YWJd_fPx1U0GgUBmcQ5B2F8wz1AjFnsyiQ3g5ljugxVlwG5JVTyQYSla6eZRufvtDcCdnpR4ntHl'
      }
    ],
    total: 225000,
    paymentMethod: 'BCA Virtual Account',
    paymentStatus: 'Lunas',
    orderStatus: 'Sedang Dikirim',
    courier: 'SiCepat BEST',
    serviceType: 'Next Day',
    trackingNo: '003498112049',
    shippingAddress: 'Jl. Pemuda No. 18, Gubeng, Kota Surabaya, Jawa Timur 60271',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCRPHmNHILvhedINPnsb3t0jPa8P7OX7qmJ5mFFX3kSaIEijGKtELarB3tjZIOFHzKPp1UB6KH15WtJPdC2YZWKhOvVL8Pbld5x1RkEevfI431vwrJGQ8DMKg1oLck8hhA6s8cIbTRmUMof4oTglY0P2pFJUYJ95WD3qNiNoD21YWJd_fPx1U0GgUBmcQ5B2F8wz1AjFnsyiQ3g5ljugxVlwG5JVTyQYSla6eZRufvtDcCdnpR4ntHl'
  },
  {
    id: '#SKC-20241023-0854',
    date: '23 Okt 2024',
    time: '09:40 WIB',
    customerName: 'Nathania Wardhana',
    location: 'Bandung, Jawa Barat',
    phone: '+62 878-1920-3311',
    itemsSummary: 'Centella Calming Treatment Kit Bundle Paket Lengkap (3 item)',
    itemCount: 3,
    items: [
      {
        productId: 'bundle-2',
        name: 'Centella Calming Treatment Kit',
        size: '3 Produk',
        price: 580000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDt1G6RO6QpQJ8QX4ictZmH1E0uHhf1HgssEoG4F9bMlAqAGnmMMVnpngni2l_bZ0pIwjmFGPUBfRfux_mzVWROlAvb7flXmMS4s2pU9qWWJzVleg_FV4kTqMxuWacHdG4zcYyXXgBdRl9LRV_iD4PVhcXU5y-nRk5AGN1uRriLZMJlJfQPJywDktm2ya3VXuC_xkVs4yahCfK6KcT89Ys1OUpIVGaSYkznijOWHsDcvE3z7xCCPg-I'
      }
    ],
    total: 580000,
    paymentMethod: 'GoPay / E-Wallet',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    courier: 'JNE YES',
    serviceType: 'Ekspres',
    trackingNo: 'JNE-BDG-99827301',
    shippingAddress: 'Jl. Dago Asri No. 5, Coblong, Kota Bandung, Jawa Barat 40135',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDt1G6RO6QpQJ8QX4ictZmH1E0uHhf1HgssEoG4F9bMlAqAGnmMMVnpngni2l_bZ0pIwjmFGPUBfRfux_mzVWROlAvb7flXmMS4s2pU9qWWJzVleg_FV4kTqMxuWacHdG4zcYyXXgBdRl9LRV_iD4PVhcXU5y-nRk5AGN1uRriLZMJlJfQPJywDktm2ya3VXuC_xkVs4yahCfK6KcT89Ys1OUpIVGaSYkznijOWHsDcvE3z7xCCPg-I'
  },
  {
    id: '#SKC-20241024-0902',
    date: '24 Okt 2024',
    time: '16:02 WIB',
    customerName: 'Rizky Ramadhan',
    location: 'Medan, Sumatera Utara',
    phone: '+62 852-9018-7711',
    itemsSummary: 'Dewy Shield Mineral Sunscreen SPF 50 1 pcs (40ml)',
    itemCount: 1,
    items: [
      {
        productId: 'prod-3',
        name: 'Dewy Shield Mineral Sunscreen SPF 50',
        size: '40ml',
        price: 165000,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyHSpW3xvZ1xhw3hhuTu6AbeyCpaNJs2SwzgA1tBYEPIz6S9Uqm_cKpWJoPge1n_1Vl7U3vQHXxFIDJHhVE3zK1j4sTUniDZ1Fil9qlylmymj4uwOqHlRaaEHIp_0OogEcI2HRNYkdORXI3A4iOAXwJ4T8gvtxmZSZSY4HbL3kRvDXCFcnlrsmVITyltHiofKsgxPRwyscRMUjpzFTL5fc3R2daIegAMnZFZCzeRATijw1zTwLndl'
      }
    ],
    total: 165000,
    paymentMethod: 'VA Mandiri',
    paymentStatus: 'Menunggu',
    orderStatus: 'Menunggu Pembayaran',
    courier: 'J&T Express',
    serviceType: 'Reguler',
    trackingNo: undefined,
    shippingAddress: 'Jl. Merdeka No. 88, Medan Petisah, Kota Medan, Sumatera Utara 20112',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyHSpW3xvZ1xhw3hhuTu6AbeyCpaNJs2SwzgA1tBYEPIz6S9Uqm_cKpWJoPge1n_1Vl7U3vQHXxFIDJHhVE3zK1j4sTUniDZ1Fil9qlylmymj4uwOqHlRaaEHIp_0OogEcI2HRNYkdORXI3A4iOAXwJ4T8gvtxmZSZSY4HbL3kRvDXCFcnlrsmVITyltHiofKsgxPRwyscRMUjpzFTL5fc3R2daIegAMnZFZCzeRATijw1zTwLndl'
  },
  {
    id: '#SKC-20241024-0879',
    date: '24 Okt 2024',
    time: '10:05 WIB',
    customerName: 'Siti Nurhaliza',
    location: 'Semarang, Jawa Tengah',
    phone: '+62 813-8871-0022',
    itemsSummary: 'Watery UV Hybrid Sunscreen 2 botol (40ml)',
    itemCount: 2,
    items: [
      {
        productId: 'prod-3',
        name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
        size: '40ml',
        price: 92000,
        quantity: 2,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep'
      }
    ],
    total: 184000,
    paymentMethod: 'ShopeePay Instant',
    paymentStatus: 'Lunas',
    orderStatus: 'Perlu Dikirim',
    courier: 'Anteraja Regular',
    serviceType: 'Reguler',
    trackingNo: undefined,
    shippingAddress: 'Jl. Pandanaran No. 34, Semarang Selatan, Kota Semarang, Jawa Tengah 50241',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep'
  }
];

export const DEFAULT_QUIZ_STATE: QuizState = {
  baseSkinType: 'oily',
  postWashCondition: 'Berminyak di zona T (dahi & hidung)',
  concerns: ['dark_spots', 'skin_barrier'],
  lifestyleFactors: ['Terpapar AC ruangan > 6 jam/hari', 'Sering terpapar terik matahari & polusi'],
  sunscreenUsage: 'occasional',
  routineComplexity: 'minimalist',
  texturePref: 'watery_gel',
  isPregnantOrNursing: true,
  targetGoal: 'brightening',
  clientName: 'Clara',
  clientContact: 'clara.pratiwi@gmail.com'
};
