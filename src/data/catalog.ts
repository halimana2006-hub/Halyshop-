import { ProductCategory } from '../types';

export const SHEIN_DEPARTMENTS: (ProductCategory | 'Tous')[] = [
  'Tous',
  'Vêtements',
  'Chaussures',
  'Sacs & Accessoires',
  'Beauté & Soins',
  'Électronique',
  'Maison & Cuisine',
];

export const SELLER_CATEGORIES: ProductCategory[] = [
  'Vêtements',
  'Chaussures',
  'Sacs & Accessoires',
  'Beauté & Soins',
  'Électronique',
  'Maison & Cuisine',
];

export interface SheinShelfBox {
  id: string;
  label: string;
  category: ProductCategory;
  subCategory: string;
  imageUrl?: string;
  subtitle: string;
  keywords: string[];
}

export const SHEIN_SHELF_BOXES: SheinShelfBox[] = [
  {
    id: 'chemises',
    label: 'Chemises',
    category: 'Vêtements',
    subCategory: 'Chemises',
    imageUrl: '/src/assets/images/cat_chemises_1797000207772.jpg',
    subtitle: 'Coton, lin & habillées',
    keywords: ['chemise', 'chemisier', 'blouse'],
  },
  {
    id: 'pantalons',
    label: 'Pantalons',
    category: 'Vêtements',
    subCategory: 'Pantalons',
    imageUrl: '/src/assets/images/cat_pantalons_1797000207604.jpg',
    subtitle: 'Jeans, cargos & tailleurs',
    keywords: ['pantalon', 'jean', 'cargo', 'chino', 'tailleur'],
  },
  {
    id: 'jogging',
    label: 'Jogging',
    category: 'Vêtements',
    subCategory: 'Jogging',
    imageUrl: '/src/assets/images/cat_jogging_1797000208054.jpg',
    subtitle: 'Survêtements & hoodies',
    keywords: ['jogging', 'survêtement', 'survetement', 'hoodie', 'sweat'],
  },
  {
    id: 'robes',
    label: 'Robes & Ensembles',
    category: 'Vêtements',
    subCategory: 'Robes & Ensembles',
    imageUrl: '/src/assets/images/product_boubou_brode_1796930822068.jpg',
    subtitle: 'Robes, boubous & tenues',
    keywords: ['robe', 'boubou', 'ensemble', 'abaya', 'jupe'],
  },
  {
    id: 'tshirts',
    label: 'T-shirts & Polos',
    category: 'Vêtements',
    subCategory: 'T-shirts & Polos',
    imageUrl: '/src/assets/images/shein_hero_fashion_1797000207014.jpg',
    subtitle: 'Hauts, polos & tops neufs',
    keywords: ['t-shirt', 'tshirt', 'polo', 'top', 'débardeur'],
  },
  {
    id: 'baskets',
    label: 'Baskets & Sneakers',
    category: 'Chaussures',
    subCategory: 'Baskets & Sneakers',
    imageUrl: '/src/assets/images/cat_chaussures_1797000208631.jpg',
    subtitle: 'Sneakers & sport neufs',
    keywords: ['basket', 'sneaker', 'tennis', 'running'],
  },
  {
    id: 'sandales',
    label: 'Sandales & Talons',
    category: 'Chaussures',
    subCategory: 'Sandales & Talons',
    imageUrl: '/src/assets/images/cat_chaussures_1797000208631.jpg',
    subtitle: 'Sandales, mules & escarpins',
    keywords: ['sandale', 'talon', 'mule', 'escarpin', 'claquettes'],
  },
  {
    id: 'ville',
    label: 'Chaussures de ville',
    category: 'Chaussures',
    subCategory: 'Chaussures de ville',
    imageUrl: '/src/assets/images/cat_chaussures_1797000208631.jpg',
    subtitle: 'Mocassins, derbies & bottines',
    keywords: ['mocassin', 'derby', 'ville', 'bottine', 'chaussure'],
  },
  {
    id: 'sacs',
    label: 'Sacs & Bijoux',
    category: 'Sacs & Accessoires',
    subCategory: 'Sacs & Bijoux',
    imageUrl: '/src/assets/images/cat_sacs_1797000209334.jpg',
    subtitle: 'Sacs à main, montres & lunettes',
    keywords: ['sac', 'lunette', 'montre', 'bijou', 'ceinture'],
  },
  {
    id: 'beaute',
    label: 'Beauté & Soins',
    category: 'Beauté & Soins',
    subCategory: 'Soins & Parfums',
    imageUrl: '/src/assets/images/product_karite_coffret_1796930822546.jpg',
    subtitle: 'Parfums, karité & maquillage',
    keywords: ['parfum', 'crème', 'karité', 'maquillage', 'soin', 'beauté'],
  },
  {
    id: 'electronique',
    label: 'Électronique',
    category: 'Électronique',
    subCategory: 'Tech & Audio',
    imageUrl: '/src/assets/images/product_smartphone_pro_1796930821898.jpg',
    subtitle: 'Téléphones, écouteurs & gadgets',
    keywords: ['téléphone', 'smartphone', 'écouteur', 'casque', 'montre connectée'],
  },
  {
    id: 'maison',
    label: 'Maison & Cuisine',
    category: 'Maison & Cuisine',
    subCategory: 'Maison & Déco',
    imageUrl: '/src/assets/images/product_cafetiere_design_1796930822499.jpg',
    subtitle: 'Décoration & électroménager',
    keywords: ['cuisine', 'cafetière', 'lampe', 'maison', 'déco'],
  },
];

export const SUBCATEGORIES_BY_CATEGORY: Record<ProductCategory, string[]> = {
  Vêtements: [
    'Chemises',
    'Pantalons',
    'Jogging',
    'Robes & Ensembles',
    'T-shirts & Polos',
    'Vestes & Manteaux',
  ],
  Chaussures: ['Baskets & Sneakers', 'Sandales & Talons', 'Chaussures de ville'],
  'Sacs & Accessoires': ['Sacs & Bijoux', 'Montres & Lunettes', 'Chapeaux & Ceintures'],
  'Beauté & Soins': ['Soins & Parfums', 'Maquillage', 'Cheveux & Perruques'],
  Électronique: ['Tech & Audio', 'Smartphones', 'Accessoires PC & Chargeurs'],
  'Maison & Cuisine': ['Maison & Déco', 'Cuisine & Cafetières', 'Linge de maison'],
  'Mode & Beauté': ['Chemises', 'Robes & Ensembles', 'Soins & Parfums'],
  Accessoires: ['Sacs & Bijoux', 'Montres & Lunettes'],
};

export function matchesSheinDepartment(
  productCategory: ProductCategory,
  selectedDepartment: ProductCategory | 'Tous',
  subCategory?: string
): boolean {
  if (selectedDepartment === 'Tous') return true;
  if (productCategory === selectedDepartment) return true;
  // Backward compatibility for legacy categories
  if (selectedDepartment === 'Vêtements' && productCategory === 'Mode & Beauté') {
    return subCategory !== 'Soins & Parfums';
  }
  if (selectedDepartment === 'Beauté & Soins' && productCategory === 'Mode & Beauté') {
    return subCategory === 'Soins & Parfums' || !subCategory;
  }
  if (selectedDepartment === 'Sacs & Accessoires' && productCategory === 'Accessoires') {
    return true;
  }
  return false;
}
