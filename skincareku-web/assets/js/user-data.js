/**
 * Skincareku - User Data Store (Konversi mockData.ts)
 * Data Produk, Paket Bundel, Ulasan Pelanggan, dan Kuesioner "Kenali Jenis Kulitmu"
 */

// Utility format mata uang Rupiah
function formatRupiah(number) {
  if (number === undefined || number === null || isNaN(number)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number).replace('Rp', 'Rp ');
}

// Data Produk Lengkap
const PRODUCTS = [
  {
    id: 'prod-1',
    sku: 'SKC-SRM-01',
    name: 'Radiance Revival Niacinamide 10% Serum',
    size: '30ml',
    category: 'serum',
    categoryLabel: 'Serum & Essence',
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
    keyBenefits: [
      'Menyamarkan noda hitam bekas jerawat (PIH)',
      'Memperkuat skin barrier sel kulit',
      'Mengecilkan tampilan pori-pori wajah'
    ],
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCGyIX_OzxEFV4Rx67Nh5rrNpVZ5pePdXVl3EfVzsv9IaCdE_ReThaL8o_Y4BGQTFxI-CtP-_tquigOdBpLZgG36QmlZ6qLV6SYkncH3zYK1qykfI07Ci99X7BNQlQIvYfVVioLSSD1EKIszkns8GUD7-oAQdMfVY66Jq4USsg78wqstxuLFaNiJ3Lrsz70twNHcSXghs62rMOI2H0VyEcy9eXmd5AfnF_Ne5hybDfe3v-AcZj4O0Oa',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80'
    ],
    usageInstructions: {
      timing: 'Pagi (AM) & Malam (PM)',
      frequency: 'Gunakan 2x sehari setelah pembersihan wajah',
      steps: [
        'Bersihkan wajah terlebih dahulu dengan cleanser ber-pH seimbang.',
        'Teteskan 2–3 tetes serum secara merata pada area wajah dan leher.',
        'Tepuk-tepuk lembut dengan gerakan memutar ke atas hingga meresap sempurna.',
        'Lanjutkan dengan pelembap (Moisturizer) dan gunakan sunscreen di pagi hari.'
      ],
      tips: 'Lakukan patch test di rahang belakang selama 24 jam sebelum pemakaian awal.'
    },
    productInfo: {
      texture: 'Watery-gel ringan, cepat meresap tanpa residu lengket',
      phLevel: 'pH fisiologis 5.2 – 5.8 (Seimbang dengan mantel asam kulit)',
      suitableFor: 'Berminyak, Kombinasi, Normal, dan Kusam'
    }
  },
  {
    id: 'prod-2',
    sku: 'SKC-MST-01',
    name: 'Ceramide Barrier Recovery Gel 50g',
    size: '50g',
    category: 'moisturizer',
    categoryLabel: 'Moisturizer & Krim',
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
    keyBenefits: [
      'Mengurangi kemerahan dan perih iritasi',
      'Memperbaiki skin barrier yang terkelupas',
      'Memberikan efek dewy glow alami'
    ],
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBuC7nz6lI3qRn5HpuVvTCQaT3uL5ut6A1ltKjF8sepK1QNtxiJZzVDL6IDLr3JGA8gM3wzywzgI5gVTjBAjyYAuKYK3ZzQ-5z83tyVeI79ZkvCt6YGcEwIhFPeHwxt8o67hYHBrj20hca-TqLKHrIJi4-UqKM14ub3ZadnS6FtXTqxcmJg2xB6kB4BjSiGu_objjrGHCr1DwXkIZt2BqqeYnCYhKxqSTSdFVad1sTWr7C585aBo3cW',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
    ],
    usageInstructions: {
      timing: 'Pagi (AM) & Malam (PM)',
      frequency: 'Gunakan setiap hari setelah serum',
      steps: [
        'Ambil seukuran kacang polong menggunakan spatula bersih.',
        'Oleskan merata ke seluruh wajah dan leher.',
        'Pijat perlahan hingga tekstur gel meleleh dan menyerap.'
      ],
      tips: 'Dapat digunakan sebagai sleeping mask dengan mengoleskan lapisan lebih tebal di malam hari.'
    },
    productInfo: {
      texture: 'Water-burst soothing gel, dingin dan menenangkan',
      phLevel: 'pH seimbang 5.5',
      suitableFor: 'Sensitif, Barrier Rusak, Kering, dan Kemerahan'
    }
  },
  {
    id: 'prod-3',
    sku: 'SKC-SUN-01',
    name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    categoryLabel: 'Sunscreen & Proteksi',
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
    altText: 'Tube sunscreen minimalis SPF 50+ dengan formula watery ringan tanpa whitecast.',
    badge: 'Top Sunscreen',
    secondaryBadge: 'Halal MUI',
    clinicalRationale: 'Non-comedogenic, nol white-cast, melindungi dari hiperpigmentasi UV dan sinar biru.',
    amOrPm: 'am',
    isFlashSale: true,
    stockLeft: 19,
    stockPercentage: 65,
    stockStatusText: 'Terjual Cepat',
    description: 'Tabir surya berbasis air dengan tekstur seringan esensi, cepat meresap tanpa efek kusam atau pedih di mata.',
    keyBenefits: [
      'Nol whitecast dan bebas lengket',
      'Perlindungan maksimal SPF 50+ PA++++',
      'Wudhu-friendly mudah dibilas air'
    ],
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80'
    ],
    usageInstructions: {
      timing: 'Pagi Hari (AM)',
      frequency: 'Aplikasikan 15-20 menit sebelum beraktivitas',
      steps: [
        'Keluarkan produk sebanyak 2 ruas jari.',
        'Oleskan merata ke seluruh wajah, telinga, dan leher.',
        'Re-aplikasi setiap 2-3 jam saat berada di luar ruangan.'
      ],
      tips: 'Aman ditumpuk di atas pelembap dan tidak menggumpal di bawah riasan.'
    },
    productInfo: {
      texture: 'Watery essence, cepat meresap tanpa rasa berminyak',
      phLevel: 'pH netral 6.0',
      suitableFor: 'Semua jenis kulit, termasuk kulit berminyak dan sensitif'
    }
  },
  {
    id: 'prod-4',
    sku: 'SKC-SRM-02',
    name: 'Salicylic Acid 2% BHA Clarifying Serum',
    size: '30ml',
    category: 'serum',
    categoryLabel: 'Serum & Essence',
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
    keyBenefits: [
      'Membersihkan komedo dan sebum menyumbat',
      'Meredakan jerawat meradang',
      'Menghaluskan tekstur kulit bruntusan'
    ],
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAc9d9ZfgwPDgGapfRb6z8Nm5FoWDk_0zj7s3Cd6Lb2eJUzAYdaeziT2TCaWWjT9kk2dfzljg1soBLV3qB8mK5i9krf_Y-VUJnLSQoubildDZ7dmVPbGrG4VFGIjCoNoS2GcxPrHhLeKeyHyD-nLvl65gi0F4v9xsfeSh9hjIjaZyV6pU0uRxqJ-oFEfg541JE9imZvu4GCv1loy-COYHhg1_UuFIzD7MV-IRWl3amu39jds3FVGhd1',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
    ],
    usageInstructions: {
      timing: 'Malam Hari (PM)',
      frequency: 'Gunakan 3-4 kali seminggu pada malam hari',
      steps: [
        'Gunakan setelah toner atau pada wajah yang kering bersih.',
        'Teteskan 2-3 tetes ke area berkomedo atau berjerawat.',
        'Kunci hidrasi dengan Ceramide Gel sesudahnya.'
      ],
      tips: 'Hindari penggunaan bersamaan dengan retinol atau AHA konsentrasi tinggi.'
    },
    productInfo: {
      texture: 'Cairan bening ringan tanpa minyak',
      phLevel: 'pH 3.8 – 4.2',
      suitableFor: 'Kulit Berjerawat, Komedo, Pori-pori Besar'
    }
  },
  {
    id: 'prod-7',
    sku: 'SKC-MST-02',
    name: 'Bakuchiol & Peptide Firming Night Cream',
    size: '50ml',
    category: 'moisturizer',
    categoryLabel: 'Moisturizer & Krim',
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
    keyBenefits: [
      'Aman untuk ibu hamil & menyusui',
      'Mengencangkan dan mengenyalkan kulit wajah',
      'Mengurangi garis halus dan kerutan ekspresi'
    ],
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBlunNNOp_pgt9JmOA6ZlzrZDWfLN5sipOeUGZABIrgD1XoFjCJn3dN7LkmO72CBvh_FwicdB2GCvQaLe0b4OPZ13iOyTllwpSJWAr9z99n0Oua0LOQ51uBB-ukERzfL3lkJbuSibNjoEB7wZFvEc1bqDo7Ru9qCiUQJEF-JEOz7BCT9hGjIsn2CZZyej_lk3jKGEQpPA4xLu5pVENWl2nxIX2aUfGNV7pYnSRjSYqmKmpur23CwOo4'
    ],
    usageInstructions: {
      timing: 'Malam Hari (PM)',
      frequency: 'Gunakan setiap malam sebagai langkah akhir perawatan',
      steps: [
        'Ambil krim secukupnya pada telapak tangan.',
        'Aplikasikan dengan pijatan lembut ke arah atas pada wajah dan leher.'
      ],
      tips: 'Sangat cocok dipadukan dengan Niacinamide serum.'
    },
    productInfo: {
      texture: 'Rich cream lembut yang meleleh di kulit',
      phLevel: 'pH 5.5',
      suitableFor: 'Anti-Aging, Kulit Kering & Matang'
    }
  },
  {
    id: 'prod-10',
    sku: 'SKC-SUN-02',
    name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    categoryLabel: 'Sunscreen & Proteksi',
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
    keyBenefits: [
      '100% mineral non-nano ramah kulit sensitif',
      'Menenangkan kemerahan dan inflamasi jerawat',
      'Matte velvet finish tanpa rasa berminyak'
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80'
    ],
    usageInstructions: {
      timing: 'Pagi Hari (AM)',
      frequency: 'Gunakan setiap pagi',
      steps: [
        'Kocok perlahan sebelum digunakan.',
        'Oleskan 2 ruas jari secara merata ke seluruh wajah.'
      ],
      tips: 'Aman untuk kulit yang sedang reaktif pasca treatment klinik.'
    },
    productInfo: {
      texture: 'Krim lotion ringan dengan matte velvet finish',
      phLevel: 'pH 6.2',
      suitableFor: 'Sensitif, Iritasi, dan Berjerawat'
    }
  }
];

// Paket Bundel Khusus
const BUNDLE_PRODUCTS = [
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
    badgeColor: 'bg-[#9d3c5e] text-white',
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
    badgeColor: 'bg-[#3f665c] text-white',
    includedProductIds: ['prod-4', 'prod-2']
  }
];

// Ulasan Pembeli Terverifikasi
const REVIEWS = [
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

// Data Default Fitur Interaktif "Kenali Jenis Kulitmu"
const DEFAULT_SKIN_PROFILE = {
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
