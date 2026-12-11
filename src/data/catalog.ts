import { ProductCategory, TargetAudience } from '../types';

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
  audienceHint?: TargetAudience;
  imageUrl: string;
  subtitle: string;
  keywords: string[];
}

export const SHEIN_SHELF_BOXES: SheinShelfBox[] = [
  // Ligne 1
  {
    id: 'vetements-homme',
    label: 'Vêtements Homme',
    category: 'Vêtements',
    subCategory: 'Vêtements Homme',
    audienceHint: 'Homme',
    imageUrl: '/assets/catalog/vetements-homme.jpg',
    subtitle: 'Chemises, pulls & polos homme',
    keywords: ['homme', 'costume', 'polo', 'boubou homme'],
  },
  {
    id: 'vetements-femme',
    label: 'Vêtements Femme',
    category: 'Vêtements',
    subCategory: 'Vêtements Femme',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/vetements-femme.jpg',
    subtitle: 'Prêt-à-porter féminin neuf',
    keywords: ['femme', 'blouse', 'tunique', 'top femme'],
  },
  {
    id: 'femme-voilee',
    label: 'Femme Voilée',
    category: 'Vêtements',
    subCategory: 'Femme Voilée',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/femme-voilee.jpg',
    subtitle: 'Abayas, voiles & modest fashion',
    keywords: ['voilée', 'voilee', 'abaya', 'hijab', 'khimar', 'jilbab', 'voile'],
  },
  {
    id: 'vetements-enfants',
    label: 'Vêtements Enfants',
    category: 'Vêtements',
    subCategory: 'Vêtements Enfants',
    audienceHint: 'Enfant',
    imageUrl: '/assets/catalog/vetements-enfants.jpg',
    subtitle: 'Filles, garçons & bébés',
    keywords: ['enfant', 'bébé', 'bebe', 'garçon', 'fille', 'junior'],
  },
  {
    id: 'jogging',
    label: 'Jogging',
    category: 'Vêtements',
    subCategory: 'Jogging',
    imageUrl: '/assets/catalog/jogging.jpg',
    subtitle: 'Survêtements & hoodies',
    keywords: ['jogging', 'survêtement', 'survetement', 'hoodie', 'sweat'],
  },
  {
    id: 'pantalons',
    label: 'Pantalons',
    category: 'Vêtements',
    subCategory: 'Pantalons',
    imageUrl: '/assets/catalog/pantalons.jpg',
    subtitle: 'Jeans, cargos & tailleurs',
    keywords: ['pantalon', 'jean', 'cargo', 'chino', 'tailleur'],
  },

  // Ligne 2
  {
    id: 'tshirts',
    label: 'T-Shirts',
    category: 'Vêtements',
    subCategory: 'T-Shirts',
    imageUrl: '/assets/catalog/tshirts.jpg',
    subtitle: 'T-shirts, débardeurs & polos',
    keywords: ['t-shirt', 'tshirt', 'tee-shirt', 'polo', 'débardeur'],
  },
  {
    id: 'chemises',
    label: 'Chemises',
    category: 'Vêtements',
    subCategory: 'Chemises',
    imageUrl: '/assets/catalog/chemises.jpg',
    subtitle: 'Coton, lin & habillées',
    keywords: ['chemise', 'chemisier'],
  },
  {
    id: 'robes',
    label: 'Robes',
    category: 'Vêtements',
    subCategory: 'Robes',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/robes.jpg',
    subtitle: 'Robes, boubous & soirées',
    keywords: ['robe', 'boubou', 'kaftan'],
  },
  {
    id: 'jupes',
    label: 'Jupes',
    category: 'Vêtements',
    subCategory: 'Jupes',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/jupes.jpg',
    subtitle: 'Jupes plissées, droites & longues',
    keywords: ['jupe'],
  },
  {
    id: 'shorts',
    label: 'Shorts',
    category: 'Vêtements',
    subCategory: 'Shorts',
    imageUrl: '/assets/catalog/shorts.jpg',
    subtitle: 'Shorts jean, sport & été',
    keywords: ['short', 'bermuda'],
  },
  {
    id: 'vestes-manteaux',
    label: 'Vestes & Manteaux',
    category: 'Vêtements',
    subCategory: 'Vestes & Manteaux',
    imageUrl: '/assets/catalog/vestes-manteaux.jpg',
    subtitle: 'Doudounes, blazers & vestes',
    keywords: ['veste', 'manteau', 'blouson', 'blazer', 'doudoune'],
  },

  // Ligne 3
  {
    id: 'ensembles',
    label: 'Ensembles',
    category: 'Vêtements',
    subCategory: 'Ensembles',
    imageUrl: '/assets/catalog/ensembles.jpg',
    subtitle: 'Ensembles 2 pièces coordonnés',
    keywords: ['ensemble', 'coordonné', 'deux pièces'],
  },
  {
    id: 'chaussures-femme',
    label: 'Chaussures Femme',
    category: 'Chaussures',
    subCategory: 'Chaussures Femme',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/chaussures-femme.jpg',
    subtitle: 'Talons, sandales & escarpins',
    keywords: ['talon', 'escarpin', 'sandale femme', 'mule', 'ballerina'],
  },
  {
    id: 'chaussures-homme',
    label: 'Chaussures Homme',
    category: 'Chaussures',
    subCategory: 'Chaussures Homme',
    audienceHint: 'Homme',
    imageUrl: '/assets/catalog/chaussures-homme.jpg',
    subtitle: 'Baskets, sneakers & mocassins',
    keywords: ['basket', 'sneaker', 'mocassin', 'derby', 'chaussure homme', 'chaussure'],
  },
  {
    id: 'sacs-a-main',
    label: 'Sacs à main',
    category: 'Sacs & Accessoires',
    subCategory: 'Sacs à main',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/sacs-a-main.jpg',
    subtitle: 'Sacs bandoulière & pochettes',
    keywords: ['sac à main', 'sac a main', 'pochette', 'cabas', 'sac'],
  },
  {
    id: 'sacs-a-dos',
    label: 'Sacs à dos',
    category: 'Sacs & Accessoires',
    subCategory: 'Sacs à dos',
    imageUrl: '/assets/catalog/sacs-a-dos.jpg',
    subtitle: 'Sacs à dos urbains & scolaires',
    keywords: ['sac à dos', 'sac a dos', 'cartable'],
  },
  {
    id: 'valises',
    label: 'Valises',
    category: 'Sacs & Accessoires',
    subCategory: 'Valises',
    imageUrl: '/assets/catalog/valises.jpg',
    subtitle: 'Valises cabine & voyage',
    keywords: ['valise', 'bagage', 'trolley'],
  },

  // Ligne 4
  {
    id: 'accessoires',
    label: 'Accessoires',
    category: 'Sacs & Accessoires',
    subCategory: 'Accessoires',
    imageUrl: '/assets/catalog/accessoires.jpg',
    subtitle: 'Lunettes, casquettes & divers',
    keywords: ['lunette', 'accessoire', 'porte-feuille', 'portefeuille'],
  },
  {
    id: 'montres',
    label: 'Montres',
    category: 'Sacs & Accessoires',
    subCategory: 'Montres',
    imageUrl: '/assets/catalog/montres.jpg',
    subtitle: 'Montres habillées & sport',
    keywords: ['montre', 'horlogerie'],
  },
  {
    id: 'bijoux',
    label: 'Bijoux',
    category: 'Sacs & Accessoires',
    subCategory: 'Bijoux',
    imageUrl: '/assets/catalog/bijoux.jpg',
    subtitle: 'Colliers, bracelets & bagues',
    keywords: ['bijou', 'collier', 'bracelet', 'bague', 'boucle'],
  },
  {
    id: 'ceintures',
    label: 'Ceintures',
    category: 'Sacs & Accessoires',
    subCategory: 'Ceintures',
    imageUrl: '/assets/catalog/ceintures.jpg',
    subtitle: 'Ceintures cuir & boucle',
    keywords: ['ceinture'],
  },
  {
    id: 'chapeaux',
    label: 'Chapeaux',
    category: 'Sacs & Accessoires',
    subCategory: 'Chapeaux',
    imageUrl: '/assets/catalog/chapeaux.jpg',
    subtitle: 'Chapeaux, bobs & casquettes',
    keywords: ['chapeau', 'casquette', 'bob', 'béret'],
  },
  {
    id: 'echarpes',
    label: 'Écharpes',
    category: 'Sacs & Accessoires',
    subCategory: 'Écharpes',
    imageUrl: '/assets/catalog/echarpes.jpg',
    subtitle: 'Écharpes, foulards & châles',
    keywords: ['écharpe', 'echarpe', 'foulard', 'châle'],
  },

  // Ligne 5
  {
    id: 'skincare',
    label: 'Skincare',
    category: 'Beauté & Soins',
    subCategory: 'Skincare',
    imageUrl: '/assets/catalog/skincare.jpg',
    subtitle: 'Sérums, nettoyants & crèmes',
    keywords: ['skincare', 'sérum', 'serum', 'crème visage', 'lotion', 'soin visage'],
  },
  {
    id: 'produits-capillaires',
    label: 'Produits Capillaires',
    category: 'Beauté & Soins',
    subCategory: 'Produits Capillaires',
    imageUrl: '/assets/catalog/produits-capillaires.jpg',
    subtitle: 'Shampoings, huiles & perruques',
    keywords: ['capillaire', 'cheveux', 'shampoing', 'huile cheveux', 'perruque', 'mèche'],
  },
  {
    id: 'beurres-karite',
    label: 'Beurres de Karité',
    category: 'Beauté & Soins',
    subCategory: 'Beurres de Karité',
    imageUrl: '/assets/catalog/beurres-karite.jpg',
    subtitle: 'Karité naturel & baumes corps',
    keywords: ['karité', 'karite', 'beurre'],
  },
  {
    id: 'beaute-maquillage',
    label: 'Beauté & Maquillage',
    category: 'Beauté & Soins',
    subCategory: 'Beauté & Maquillage',
    audienceHint: 'Femme',
    imageUrl: '/assets/catalog/beaute-maquillage.jpg',
    subtitle: 'Palettes, rouges à lèvres & teint',
    keywords: ['maquillage', 'palette', 'rouge à lèvres', 'fond de teint', 'mascara'],
  },
  {
    id: 'hygiene-soins',
    label: 'Hygiène & Soins',
    category: 'Beauté & Soins',
    subCategory: 'Hygiène & Soins',
    imageUrl: '/assets/catalog/hygiene-soins.jpg',
    subtitle: 'Gels douche, savons & soins corps',
    keywords: ['hygiène', 'hygiene', 'savon', 'gel douche', 'déodorant', 'soin corps'],
  },
  {
    id: 'parfums',
    label: 'Parfums',
    category: 'Beauté & Soins',
    subCategory: 'Parfums',
    imageUrl: '/assets/catalog/parfums.jpg',
    subtitle: 'Eaux de parfum & brumes',
    keywords: ['parfum', 'eau de toilette', 'brume', 'encens', 'thiouraye'],
  },
];

export const SUBCATEGORIES_BY_CATEGORY: Record<ProductCategory, string[]> = {
  Vêtements: [
    'Vêtements Homme',
    'Vêtements Femme',
    'Femme Voilée',
    'Vêtements Enfants',
    'Jogging',
    'Pantalons',
    'T-Shirts',
    'Chemises',
    'Robes',
    'Jupes',
    'Shorts',
    'Vestes & Manteaux',
    'Ensembles',
  ],
  Chaussures: ['Chaussures Femme', 'Chaussures Homme'],
  'Sacs & Accessoires': [
    'Sacs à main',
    'Sacs à dos',
    'Valises',
    'Accessoires',
    'Montres',
    'Bijoux',
    'Ceintures',
    'Chapeaux',
    'Écharpes',
  ],
  'Beauté & Soins': [
    'Skincare',
    'Produits Capillaires',
    'Beurres de Karité',
    'Beauté & Maquillage',
    'Hygiène & Soins',
    'Parfums',
  ],
  Électronique: ['Smartphones', 'Audio & Casques', 'Accessoires Tech'],
  'Maison & Cuisine': ['Maison & Déco', 'Cuisine & Cafetières', 'Linge de maison'],
  'Mode & Beauté': ['Vêtements Femme', 'Robes', 'Skincare', 'Parfums'],
  Accessoires: ['Sacs à main', 'Montres', 'Bijoux', 'Accessoires'],
};

export function matchesSheinDepartment(
  productCategory: ProductCategory,
  selectedDepartment: ProductCategory | 'Tous',
  subCategory?: string
): boolean {
  if (selectedDepartment === 'Tous') return true;
  if (productCategory === selectedDepartment) return true;
  if (selectedDepartment === 'Vêtements' && productCategory === 'Mode & Beauté') {
    return (
      subCategory !== 'Soins & Parfums' &&
      subCategory !== 'Skincare' &&
      subCategory !== 'Parfums'
    );
  }
  if (selectedDepartment === 'Beauté & Soins' && productCategory === 'Mode & Beauté') {
    return (
      subCategory === 'Soins & Parfums' ||
      subCategory === 'Skincare' ||
      subCategory === 'Parfums' ||
      !subCategory
    );
  }
  if (selectedDepartment === 'Sacs & Accessoires' && productCategory === 'Accessoires') {
    return true;
  }
  return false;
}
