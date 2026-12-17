export type SituationSlug = "dormir" | "concentracion" | "sensibilidad" | "eventos" | "chicos";

export type ProductKind = "model" | "accessory" | "pack";

export type ProductImage = {
  src: string;
  alt: string;
};

export type ProductColor = {
  name: string;
  hex: string;
  /** Fotos de este color, en orden: recorte sobre color → lifestyle → almohadillas → estuche → escala. */
  images: ProductImage[];
  /** Stock de referencia del catálogo. En la ficha se lee en vivo con getLiveStock(). */
  stock: number;
};

export type Faq = { q: string; a: string };

export type PerfectFor = { title: string; text: string; image: ProductImage };

export type PackItem = { productId: string; qty: number };

export type Product = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  /** Admite **negritas** para resaltar el beneficio. */
  tagline: string;
  /** Subtítulo de 2 palabras para el mega-menú ("Sueño profundo"). */
  shortSubtitle: string;
  situations: SituationSlug[];
  price: number;
  /**
   * Precio anterior REAL (el que se cobró efectivamente antes de la promo).
   * Un tachado inventado es publicidad engañosa (DNU 274/2019).
   */
  compareAtPrice?: number;
  /** SOLO el dato real de la ficha técnica del proveedor. null = no se muestra. */
  noiseReductionDb: number | null;
  colors: ProductColor[];
  earTipSizes: string[];
  promoLabel?: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  /** 3–4 beneficios con su dato, pegados al precio en la ficha. */
  benefits: string[];
  whatsInTheBox: string[];
  perfectFor: PerfectFor[];
  /** Descripción en imágenes largas (formato landing). */
  descriptionImages: ProductImage[];
  video?: { src: string; poster: string };
  /** Foto lifestyle para el hover de la tarjeta. */
  lifestyleImage: ProductImage;
  faqs: Faq[];
  /** Solo con reseñas reales. */
  rating?: number;
  reviewCount?: number;
  complementaryIds: string[];
  attrs: {
    /** ¿Deja pasar voces? */
    letsVoicesThrough: "si" | "no" | "parcial";
    /** ¿Apto para dormir de costado? */
    sideSleeperFriendly: boolean;
    /** Para qué es, en una línea (comparador). */
    bestFor: string;
  };
  /** Solo packs: qué incluye. */
  packItems?: PackItem[];
};
