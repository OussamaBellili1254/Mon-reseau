import type { Property, Testimonial, WebsiteSettings } from '../types';

const photo = (id: string, width = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const seedProperties: Property[] = [
  {
    id: 'mr-001', title: 'Villa Jasmin — lumière sur la Méditerranée', slug: 'villa-jasmin-gammarth', reference: 'MR-2026-001',
    description: 'Au cœur de Gammarth, cette villa contemporaine aux lignes épurées s’ouvre sur un jardin paysager et une piscine à débordement. Ses généreux espaces de vie, baignés de lumière, prolongent une élégante suite parentale et trois chambres confortables. Une adresse rare pour savourer la douceur de vivre tunisienne.',
    transactionType: 'sale', category: 'villa', price: 780000, currency: 'TND', city: 'Tunis', neighborhood: 'Gammarth', address: 'Gammarth, Tunis', surface: 286, landArea: 420, bedrooms: 4, bathrooms: 3, livingRooms: 2,
    condition: 'Excellent état', yearBuilt: 2021, parking: true, garage: true, pool: true, garden: true, balcony: true, terrace: true, elevator: false, airConditioning: true, heating: true, furnished: false, security: true,
    amenities: ['Cuisine équipée', 'Suite parentale', 'Vue mer', 'Domotique'], images: [photo('photo-1600607687939-ce8a6c25118c'), photo('photo-1600566753086-00f18fb6b3ea'), photo('photo-1600047509807-ba8f99d2cdde')], status: 'available', publicationStatus: 'published', featured: true, exclusive: true, createdAt: '2026-12-16T10:00:00.000Z', publishedAt: '2026-12-16T10:00:00.000Z', latitude: 36.919, longitude: 10.282,
  },
  {
    id: 'mr-002', title: 'Appartement Le Belvédère', slug: 'appartement-belvedere-tunis', reference: 'MR-2026-002',
    description: 'Au sein d’une résidence soigneusement entretenue, cet appartement traversant offre un séjour lumineux ouvert sur un balcon arboré. La cuisine indépendante est aménagée et les trois chambres disposent de rangements intégrés. Proche des commerces, des écoles et du centre-ville, il est idéal pour une vie citadine sereine.',
    transactionType: 'rent', category: 'apartment', price: 1850, currency: 'TND', city: 'Tunis', neighborhood: 'Belvédère', address: 'Belvédère, Tunis', surface: 145, bedrooms: 3, bathrooms: 2, livingRooms: 1, floor: 3, totalFloors: 6,
    condition: 'Très bon état', yearBuilt: 2018, parking: true, garage: false, pool: false, garden: false, balcony: true, terrace: false, elevator: true, airConditioning: true, heating: true, furnished: false, security: true,
    amenities: ['Cuisine équipée', 'Placards intégrés', 'Résidence sécurisée'], images: [photo('photo-1600210492486-724fe5c67fb0'), photo('photo-1600607687939-ce8a6c25118c'), photo('photo-1600566753086-00f18fb6b3ea')], status: 'available', publicationStatus: 'published', featured: true, exclusive: false, createdAt: '2026-12-15T12:00:00.000Z', publishedAt: '2026-12-15T12:00:00.000Z', latitude: 36.817, longitude: 10.181,
  },
  {
    id: 'mr-003', title: 'Maison de charme à Sidi Bou Saïd', slug: 'maison-charme-sidi-bou-said', reference: 'MR-2026-003',
    description: 'Dans l’un des quartiers les plus prisés du village, une demeure de caractère où le blanc et le bleu dialoguent avec la pierre ancienne. Le patio central apporte une lumière douce aux espaces de réception. Une terrasse intimiste offre une vue dégagée sur le golfe de Tunis.',
    transactionType: 'sale', category: 'house', price: 1200000, currency: 'TND', city: 'Tunis', neighborhood: 'Sidi Bou Saïd', address: 'Sidi Bou Saïd, Tunis', surface: 240, landArea: 310, bedrooms: 3, bathrooms: 2, livingRooms: 2,
    condition: 'Rénové', yearBuilt: 1985, parking: true, garage: false, pool: false, garden: true, balcony: false, terrace: true, elevator: false, airConditioning: true, heating: false, furnished: false, security: true,
    amenities: ['Patio', 'Vue panoramique', 'Cheminée', 'Pierre naturelle'], images: [photo('photo-1600596542815-ffad4c1539a9'), photo('photo-1600607687920-4e2a09cf159d'), photo('photo-1600607687939-ce8a6c25118c')], status: 'available', publicationStatus: 'published', featured: true, exclusive: true, createdAt: '2026-12-13T09:00:00.000Z', publishedAt: '2026-12-13T09:00:00.000Z', latitude: 36.870, longitude: 10.342,
  },
  {
    id: 'mr-004', title: 'Résidence Azur — Port El Kantaoui', slug: 'residence-azur-port-el-kantaoui', reference: 'MR-2026-004',
    description: 'À quelques pas de la marina, cet appartement contemporain associe confort, calme et vues dégagées. Il comprend deux chambres, une belle pièce de vie avec cuisine ouverte et une terrasse idéale pour les longues soirées d’été. Résidence avec ascenseur, gardien et piscine commune.',
    transactionType: 'rent', category: 'apartment', price: 2200, currency: 'TND', city: 'Sousse', neighborhood: 'Port El Kantaoui', address: 'Port El Kantaoui, Sousse', surface: 112, bedrooms: 2, bathrooms: 2, livingRooms: 1, floor: 2, totalFloors: 5,
    condition: 'Excellent état', yearBuilt: 2022, parking: true, garage: false, pool: true, garden: false, balcony: true, terrace: true, elevator: true, airConditioning: true, heating: true, furnished: true, security: true,
    amenities: ['Résidence avec piscine', 'Entièrement meublé', 'Proche marina'], images: [photo('photo-1600566753190-17f0baa2a6c3'), photo('photo-1600607687939-ce8a6c25118c'), photo('photo-1600210492486-724fe5c67fb0')], status: 'available', publicationStatus: 'published', featured: true, exclusive: false, createdAt: '2026-12-12T14:00:00.000Z', publishedAt: '2026-12-12T14:00:00.000Z', latitude: 35.895, longitude: 10.598,
  },
  {
    id: 'mr-005', title: 'Terrain d’exception — Hammamet Nord', slug: 'terrain-exception-hammamet-nord', reference: 'MR-2026-005',
    description: 'Une belle opportunité pour concrétiser un projet résidentiel dans un secteur recherché d’Hammamet Nord. Terrain plat de 740 m², accès facile et environnement résidentiel calme, à proximité des plages et des commodités. Dossier urbanistique disponible auprès de notre équipe.',
    transactionType: 'sale', category: 'land', price: 410000, currency: 'TND', city: 'Hammamet', neighborhood: 'Hammamet Nord', address: 'Hammamet Nord, Nabeul', surface: 740, landArea: 740, bedrooms: 0, bathrooms: 0,
    condition: 'Viabilisé', parking: false, garage: false, pool: false, garden: false, balcony: false, terrace: false, elevator: false, airConditioning: false, heating: false, furnished: false, security: false,
    amenities: ['Terrain viabilisé', 'Titre foncier individuel', 'Quartier résidentiel'], images: [photo('photo-1500382017468-9049fed747ef'), photo('photo-1600596542815-ffad4c1539a9'), photo('photo-1600047509807-ba8f99d2cdde')], status: 'available', publicationStatus: 'published', featured: true, exclusive: false, createdAt: '2026-12-11T11:00:00.000Z', publishedAt: '2026-12-11T11:00:00.000Z', latitude: 36.407, longitude: 10.621,
  },
  {
    id: 'mr-006', title: 'Villa Dar El Bahr — Cap Bon', slug: 'villa-dar-el-bahr-cap-bon', reference: 'MR-2026-006',
    description: 'Entre jardin méditerranéen et horizon bleu, cette propriété familiale dévoile de beaux volumes et des prestations pensées pour le confort au quotidien. Quatre chambres, des espaces de réception généreux et une terrasse ombragée composent un lieu de vie chaleureux à deux pas du littoral.',
    transactionType: 'sale', category: 'villa', price: 940000, currency: 'TND', city: 'Hammamet', neighborhood: 'Mrezga', address: 'Mrezga, Hammamet', surface: 320, landArea: 560, bedrooms: 4, bathrooms: 4, livingRooms: 2,
    condition: 'Très bon état', yearBuilt: 2020, parking: true, garage: true, pool: true, garden: true, balcony: true, terrace: true, elevator: false, airConditioning: true, heating: true, furnished: false, security: true,
    amenities: ['Suite parentale', 'Cuisine américaine', 'Piscine privée', 'Arrosage automatique'], images: [photo('photo-1600047509807-ba8f99d2cdde'), photo('photo-1600566753190-17f0baa2a6c3'), photo('photo-1600596542815-ffad4c1539a9')], status: 'available', publicationStatus: 'published', featured: true, exclusive: true, createdAt: '2026-12-10T08:00:00.000Z', publishedAt: '2026-12-10T08:00:00.000Z', latitude: 36.436, longitude: 10.702,
  },
  {
    id: 'mr-007', title: 'Duplex contemporain — Sahloul', slug: 'duplex-contemporain-sahloul-sousse', reference: 'MR-2026-007',
    description: 'Un duplex lumineux aux finitions actuelles, organisé autour d’un vaste séjour et d’une terrasse privée. Les espaces nuit sont préservés à l’étage et les rangements ont été pensés sur mesure. Commerces, écoles et axes principaux sont accessibles en quelques minutes.',
    transactionType: 'sale', category: 'apartment', price: 530000, currency: 'TND', city: 'Sousse', neighborhood: 'Sahloul', address: 'Sahloul, Sousse', surface: 198, bedrooms: 3, bathrooms: 2, livingRooms: 1, floor: 4, totalFloors: 4,
    condition: 'Neuf', yearBuilt: 2024, parking: true, garage: true, pool: false, garden: false, balcony: true, terrace: true, elevator: true, airConditioning: true, heating: true, furnished: false, security: true,
    amenities: ['Terrasse privative', 'Cuisine équipée', 'Double vitrage'], images: [photo('photo-1600210492486-724fe5c67fb0'), photo('photo-1600566753086-00f18fb6b3ea'), photo('photo-1600607687939-ce8a6c25118c')], status: 'available', publicationStatus: 'published', featured: false, exclusive: false, createdAt: '2026-12-09T10:00:00.000Z', publishedAt: '2026-12-09T10:00:00.000Z', latitude: 35.827, longitude: 10.607,
  },
  {
    id: 'mr-008', title: 'Espace commercial — Centre-ville', slug: 'espace-commercial-centre-ville-tunis', reference: 'MR-2026-008',
    description: 'Local commercial bénéficiant d’une belle visibilité sur un axe passant du centre-ville. Espace modulable, vitrine en façade et accès de plain-pied. Convient à une boutique, une agence ou une activité de services. Disponibilité immédiate.',
    transactionType: 'rent', category: 'commercial', price: 3200, currency: 'TND', city: 'Tunis', neighborhood: 'Centre-ville', address: 'Centre-ville, Tunis', surface: 96, bedrooms: 0, bathrooms: 1,
    condition: 'Très bon état', parking: false, garage: false, pool: false, garden: false, balcony: false, terrace: false, elevator: false, airConditioning: true, heating: false, furnished: false, security: true,
    amenities: ['Vitrine sur rue', 'Rideau métallique', 'Disponible immédiatement'], images: [photo('photo-1497366754035-f200968a6e72'), photo('photo-1600607687939-ce8a6c25118c'), photo('photo-1497366216548-37526070297c')], status: 'available', publicationStatus: 'published', featured: false, exclusive: false, createdAt: '2026-12-08T10:00:00.000Z', publishedAt: '2026-12-08T10:00:00.000Z', latitude: 36.800, longitude: 10.182,
  },
];

export const seedTestimonials: Testimonial[] = [
  { id: 't-01', name: 'Inès Ben Salem', role: 'Acquéreuse · Tunis', quote: 'Une équipe à l’écoute, toujours disponible et très professionnelle. Nous avons trouvé la maison qui correspond à notre famille en toute sérénité.', rating: 5, date: '2026-11-18', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80', published: true },
  { id: 't-02', name: 'Karim Gharbi', role: 'Propriétaire · La Marsa', quote: 'De l’estimation à la remise des clés, chaque étape a été parfaitement expliquée. Un accompagnement humain et transparent que je recommande.', rating: 5, date: '2026-10-29', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80', published: true },
  { id: 't-03', name: 'Maya Trabelsi', role: 'Locataire · Sousse', quote: 'Un service efficace et attentionné. Les visites étaient bien organisées et toutes mes questions ont reçu une réponse claire.', rating: 5, date: '2026-10-02', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&q=80', published: true },
];

export const defaultSettings: WebsiteSettings = {
  agencyName: 'MON RÉSEAU', logoUrl: '', slogan: 'Votre projet immobilier, notre priorité.', phone: '+216 71 000 000', whatsapp: '+216 71 000 000', email: 'contact@monreseau.tn',
  address: 'Tunis, Tunisie', businessHours: 'Lundi – Vendredi · 09:00 – 18:00', facebook: '', instagram: '', linkedin: '',
  heroTitle: 'Votre projet immobilier commence ici.', heroSubtitle: 'Découvrez une sélection de biens immobiliers et trouvez le logement qui correspond parfaitement à vos ambitions.',
  aboutText: 'MON RÉSEAU est une agence immobilière indépendante qui accompagne chaque projet avec exigence, transparence et proximité. De la première visite à la remise des clés, nos conseillers mettent leur expertise au service de votre histoire.',
  primaryColor: '#022b60', accentColor: '#f97d1b', experienceYears: 12, satisfiedClients: 98, transactionsCompleted: 350,
  seoTitle: 'MON RÉSEAU | Agence Immobilière', seoDescription: 'Votre projet immobilier, notre priorité. Achat, location et accompagnement immobilier en Tunisie.',
};
