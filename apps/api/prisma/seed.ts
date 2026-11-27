import { PrismaClient, Prisma, PurchaseMode, Currency, ListingType } from '@prisma/client';

const prisma = new PrismaClient();

type CategorySeed = {
  name: string;
  slug: string;
  purchaseMode: PurchaseMode;
  allowsRent?: boolean;
  attributes: Prisma.InputJsonValue;
  children?: Omit<CategorySeed, 'children'>[];
};

// Los hijos listan solo sus campos propios: main() les agrega los del padre.
const categories: CategorySeed[] = [
  {
    name: 'Automotores',
    slug: 'automotores',
    purchaseMode: 'INQUIRY',
    attributes: [
      { key: 'marca', label: 'Marca', type: 'text', required: true },
      { key: 'modelo', label: 'Modelo', type: 'text', required: true },
      { key: 'ano', label: 'Año', type: 'number', required: true },
      { key: 'km', label: 'Kilometraje', type: 'number', unit: 'km' },
      { key: 'combustible', label: 'Combustible', type: 'select', options: ['Nafta', 'Diésel', 'GNC', 'Híbrido', 'Eléctrico'] },
      { key: 'transmision', label: 'Transmisión', type: 'select', options: ['Manual', 'Automática'] },
      { key: 'color', label: 'Color', type: 'text' },
    ],
    children: [
      {
        name: 'Autos',
        slug: 'autos',
        purchaseMode: 'INQUIRY',
        attributes: [{ key: 'puertas', label: 'Puertas', type: 'number' }],
      },
      {
        name: 'Motos',
        slug: 'motos',
        purchaseMode: 'INQUIRY',
        attributes: [{ key: 'cilindrada', label: 'Cilindrada', type: 'number', unit: 'cc' }],
      },
      {
        name: 'Camionetas',
        slug: 'camionetas',
        purchaseMode: 'INQUIRY',
        attributes: [{ key: 'traccion', label: 'Tracción', type: 'select', options: ['4x2', '4x4'] }],
      },
    ],
  },
  {
    name: 'Inmuebles',
    slug: 'inmuebles',
    purchaseMode: 'INQUIRY',
    allowsRent: true,
    attributes: [
      { key: 'dormitorios', label: 'Dormitorios', type: 'number' },
      { key: 'banos', label: 'Baños', type: 'number' },
      { key: 'm2', label: 'Superficie cubierta', type: 'number', unit: 'm²' },
      { key: 'm2_terreno', label: 'Superficie del terreno', type: 'number', unit: 'm²' },
      { key: 'cochera', label: 'Cochera', type: 'boolean' },
      { key: 'amoblado', label: 'Amoblado', type: 'boolean' },
    ],
    children: [
      { name: 'Casas', slug: 'casas', purchaseMode: 'INQUIRY', allowsRent: true, attributes: [] },
    ],
  },
  {
    name: 'Antigüedades',
    slug: 'antiguedades',
    purchaseMode: 'INQUIRY',
    attributes: [
      { key: 'epoca', label: 'Época', type: 'text' },
      { key: 'material', label: 'Material', type: 'text' },
      { key: 'medidas', label: 'Medidas', type: 'text' },
      { key: 'conservacion', label: 'Estado de conservación', type: 'select', options: ['Excelente', 'Bueno', 'Regular', 'Para restaurar'] },
    ],
  },
  {
    name: 'Joyas',
    slug: 'joyas',
    purchaseMode: 'CART',
    attributes: [
      { key: 'material', label: 'Material', type: 'select', options: ['Oro', 'Plata', 'Acero quirúrgico', 'Otro'] },
      { key: 'quilates', label: 'Kilates', type: 'number' },
      { key: 'tipo', label: 'Tipo', type: 'select', options: ['Anillo', 'Collar', 'Aros', 'Pulsera', 'Cadena', 'Otro'] },
      { key: 'peso_gramos', label: 'Peso', type: 'number', unit: 'g' },
      { key: 'certificado', label: 'Certificado', type: 'boolean' },
    ],
  },
  {
    name: 'Herramientas',
    slug: 'herramientas',
    purchaseMode: 'CART',
    attributes: [
      { key: 'tipo', label: 'Tipo', type: 'select', options: ['Manual', 'Eléctrica'] },
      { key: 'marca', label: 'Marca', type: 'text' },
    ],
  },
  {
    name: 'Pasatiempos y Hobbys',
    slug: 'pasatiempos-y-hobbys',
    purchaseMode: 'CART',
    attributes: [{ key: 'marca', label: 'Marca', type: 'text' }],
  },
  {
    name: 'Celulares',
    slug: 'celulares',
    purchaseMode: 'CART',
    attributes: [
      { key: 'marca', label: 'Marca', type: 'text', required: true },
      { key: 'modelo', label: 'Modelo', type: 'text', required: true },
      { key: 'almacenamiento', label: 'Almacenamiento', type: 'number', unit: 'GB' },
      { key: 'ram', label: 'RAM', type: 'number', unit: 'GB' },
      { key: 'color', label: 'Color', type: 'text' },
      { key: 'liberado', label: 'Liberado', type: 'boolean' },
    ],
  },
  {
    name: 'Muebles',
    slug: 'muebles',
    purchaseMode: 'CART',
    attributes: [
      { key: 'material', label: 'Material', type: 'select', options: ['Madera', 'Metal', 'Vidrio', 'Cuero', 'Otro'] },
      { key: 'color', label: 'Color', type: 'text' },
      { key: 'dimensiones', label: 'Dimensiones', type: 'text', unit: 'cm' },
      { key: 'entrega', label: 'Incluye entrega', type: 'boolean' },
    ],
  },
  {
    name: 'Deportes',
    slug: 'deportes',
    purchaseMode: 'CART',
    attributes: [
      { key: 'deporte', label: 'Deporte', type: 'text' },
      { key: 'marca', label: 'Marca', type: 'text' },
      { key: 'talle', label: 'Talle', type: 'text' },
    ],
  },
  {
    name: 'Instrumentos Musicales',
    slug: 'instrumentos-musicales',
    purchaseMode: 'CART',
    attributes: [
      { key: 'tipo', label: 'Tipo', type: 'text' },
      { key: 'marca', label: 'Marca', type: 'text' },
    ],
  },
  {
    name: 'Servicios',
    slug: 'servicios',
    purchaseMode: 'INQUIRY',
    attributes: [
      { key: 'tipo_servicio', label: 'Tipo de servicio', type: 'text', required: true },
      { key: 'zona', label: 'Zona de cobertura', type: 'text' },
      { key: 'modalidad', label: 'Modalidad', type: 'select', options: ['Presencial', 'Remoto', 'Ambas'] },
    ],
  },
];

const products: {
  title: string;
  slug: string;
  categorySlug: string;
  price: number | null;
  currency: Currency;
  listingType: ListingType;
  compareAtPrice?: number;
  condition: 'NEW' | 'USED';
  stock: number;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE';
  isFeatured?: boolean;
  location?: string;
  description?: string;
  attributes: Record<string, unknown>;
}[] = [
  {
    title: 'Moto 150cc (demo)',
    slug: 'moto-150cc-demo',
    categorySlug: 'motos',
    price: 3200,
    currency: 'USD',
    listingType: 'SALE',
    condition: 'USED',
    stock: 1,
    status: 'ACTIVE',
    isFeatured: true,
    description: 'Producto de prueba. Único dueño, service al día.',
    attributes: { marca: 'Suzuki', modelo: 'Gixxer 150', ano: 2021, km: 18500, combustible: 'Nafta', transmision: 'Manual', color: 'Negro', cilindrada: 150 },
  },
  {
    title: 'Casa 3 dormitorios con quincho (demo)',
    slug: 'casa-3-dormitorios-quincho-demo',
    categorySlug: 'casas',
    price: 650000,
    currency: 'ARS',
    listingType: 'RENT',
    condition: 'USED',
    stock: 1,
    status: 'ACTIVE',
    description: 'Producto de prueba. Alquiler mensual.',
    attributes: { dormitorios: 3, banos: 2, m2: 180, m2_terreno: 400, cochera: true, amoblado: true },
  },
  {
    title: 'Celular 128 GB liberado (demo)',
    slug: 'celular-128gb-liberado-demo',
    categorySlug: 'celulares',
    price: 280000,
    currency: 'ARS',
    listingType: 'SALE',
    condition: 'USED',
    stock: 2,
    status: 'ACTIVE',
    description: 'Producto de prueba.',
    attributes: { marca: 'Samsung', modelo: 'Galaxy A (demo)', almacenamiento: 128, ram: 6, color: 'Negro', liberado: true },
  },
  {
    title: 'Sillón de cuero 3 cuerpos (demo)',
    slug: 'sillon-cuero-3-cuerpos-demo',
    categorySlug: 'muebles',
    price: 450000,
    compareAtPrice: 600000,
    currency: 'ARS',
    listingType: 'SALE',
    condition: 'USED',
    stock: 1,
    status: 'ACTIVE',
    isFeatured: true,
    description: 'Producto de prueba. Retiro por el comprador.',
    attributes: { material: 'Cuero', color: 'Marrón', dimensiones: '210x95 cm', entrega: false },
  },
  {
    title: 'Cadena de oro 18k 22cm (demo)',
    slug: 'cadena-oro-18k-22cm-demo',
    categorySlug: 'joyas',
    price: 780,
    currency: 'USD',
    listingType: 'SALE',
    condition: 'NEW',
    stock: 3,
    status: 'ACTIVE',
    description: 'Producto de prueba.',
    attributes: { material: 'Oro', quilates: 18, tipo: 'Cadena', certificado: true },
  },
  {
    title: 'Servicio de plomería (demo)',
    slug: 'servicio-plomeria-demo',
    categorySlug: 'servicios',
    price: null, // precio "a consultar"
    currency: 'ARS',
    listingType: 'SALE',
    condition: 'NEW',
    stock: 1,
    status: 'ACTIVE',
    description: 'Producto de prueba para el caso de precio a consultar.',
    attributes: { tipo_servicio: 'Plomería', zona: 'Zona centro', modalidad: 'Presencial' },
  },
];

async function upsertCategory(
  def: Omit<CategorySeed, 'children'>,
  sortOrder: number,
  parentId: string | null,
) {
  const data = {
    name: def.name,
    purchaseMode: def.purchaseMode,
    allowsRent: def.allowsRent ?? false,
    attributes: def.attributes,
    sortOrder,
    parentId,
    isActive: true,
  };
  return prisma.category.upsert({
    where: { slug: def.slug },
    update: data, // actualiza: podés editar este archivo y volver a correrlo
    create: { slug: def.slug, ...data },
  });
}

async function seedDemoProducts() {
  const categoryMap = new Map(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id]),
  );

  for (const p of products) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) {
      console.warn(`Categoria ${p.categorySlug} no encontrada, salteando ${p.slug}`);
      continue;
    }
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {}, // no pisa ediciones manuales de los productos demo
      create: {
        title: p.title,
        slug: p.slug,
        categoryId,
        description: p.description,
        price: p.price,
        currency: p.currency,
        listingType: p.listingType,
        compareAtPrice: p.compareAtPrice,
        condition: p.condition,
        stock: p.stock,
        status: p.status,
        isFeatured: p.isFeatured ?? false,
        location: p.location,
        attributes: p.attributes as Prisma.InputJsonValue,
      },
    });
  }
}

async function main() {
  console.log('Seedeando Fortezze...');

  // for (const [i, cat] of categories.entries()) {
  //   const { children, ...parentData } = cat;
  //   const parent = await upsertCategory(parentData, i, null);
  //   for (const [j, child] of (children ?? []).entries()) {
  //     await upsertCategory(child, j, parent.id);
  //   }
  // }

  for (const [i, cat] of categories.entries()) {
    const { children, ...parentData } = cat;
    const parent = await upsertCategory(parentData, i, null);
    const parentAttrs = cat.attributes as Prisma.InputJsonArray;
    for (const [j, child] of (children ?? []).entries()) {
      // La API no hereda atributos: cada hijo guarda los del padre + los suyos
      const ownAttrs = child.attributes as Prisma.InputJsonArray;
      await upsertCategory({ ...child, attributes: [...parentAttrs, ...ownAttrs] }, j, parent.id);
    }
  }

  if (process.env.NODE_ENV === 'production') {
    console.log('Producción: se omiten los productos demo.');
  } else {
    await seedDemoProducts();
  }

  console.log('Seed completado.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());