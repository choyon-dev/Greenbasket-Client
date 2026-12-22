import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { RichText } from '@/components/rich-text';
import { SegmentedControl } from '@/components/segmented-control';
import { ShopPreviewContext } from '@/features/cart/shop-preview';
import { useCategories, type Product } from '@/features/catalogue/catalogue-api';
import { ProductCard } from '@/features/catalogue/product-card';
import { ProductGallery } from '@/features/product/product-gallery';
import { ProductBuyBox } from '@/features/product/product-buy-box';
import { getDhakaDay } from '@/lib/format';
import { takaSchema, wholeNumberSchema } from '@/lib/form-schemas';
import type { ProductFormInput } from './product-form-schema';

/** The width at which the product page is drawn before it is scaled down to the panel. */
const PAGE_WIDTH = 760;

/**
 * Draws its content at a fixed width and scales it to the space there is, as a picture of the
 * page. A transform, unlike zoom, keeps the reported positions of everything correct.
 */
function ScaledFrame({ width, children }: { width: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ scale: 1, height: 0 });

  useLayoutEffect(() => {
    const outerBox = outer.current;
    const innerBox = inner.current;
    if (!outerBox || !innerBox) return;
    const update = () => {
      const scale = Math.min(1, outerBox.clientWidth / width);
      setFrame({ scale, height: innerBox.offsetHeight * scale });
    };
    const observer = new ResizeObserver(update);
    observer.observe(outerBox);
    observer.observe(innerBox);
    update();
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={outer} className="overflow-hidden" style={{ height: frame.height || undefined }}>
      <div
        ref={inner}
        className="origin-top-left"
        style={{ width, transform: `scale(${frame.scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

/** The stock that a new product starts with is in the form; a saved one keeps its own. */
interface ProductPreviewProps {
  values: ProductFormInput;
  savedStock?: number;
  /** In a sheet, whose title already says "Preview". */
  isInSheet?: boolean;
}

const VIEWS = [
  { value: 'page', label: 'Product page' },
  { value: 'card', label: 'Card in the shop' },
] as const;

type View = (typeof VIEWS)[number]['value'];

const toPaisa = (text: string) => takaSchema.safeParse(text).data ?? 0;
const toCount = (text: string) => wholeNumberSchema.safeParse(text).data;

/** An offer counts only inside its days, as on the server. Without days it always counts. */
function isOfferRunning(from: string, until: string): boolean {
  const today = getDhakaDay(new Date());
  return (from === '' || from <= today) && (until === '' || today <= until);
}

/** What visitors would see, worked out from the form as the server would. */
export function toPreviewProduct(values: ProductFormInput, savedStock?: number): Product {
  const regularPrice = toPaisa(values.regularPrice);
  const offerPrice = toPaisa(values.sellingPrice) || regularPrice;
  const isOffer = offerPrice < regularPrice && isOfferRunning(values.offerFrom, values.offerUntil);
  const sellingPrice = isOffer ? offerPrice : regularPrice;
  const stock = savedStock ?? toCount(values.stock) ?? 0;
  // Without its own threshold, the store default applies, which only the server knows.
  const lowStock = toCount(values.lowStockThreshold) ?? 0;

  return {
    id: 'preview',
    name: values.name.trim() || 'Product name',
    slug: values.slug || 'preview',
    shortDescription: values.shortDescription.trim() || null,
    description: values.description,
    categoryId: values.categoryId,
    images: values.images,
    cutoutUrl: values.cutoutUrl,
    unit: values.unit.trim() || 'Unit',
    regularPrice,
    sellingPrice,
    discountPercent:
      regularPrice > 0 ? Math.floor(((regularPrice - sellingPrice) * 100) / regularPrice) : 0,
    offerUntil: isOffer && values.offerUntil !== '' ? values.offerUntil : null,
    stock,
    stockStatus: stock === 0 ? 'out_of_stock' : stock <= lowStock ? 'low_stock' : 'in_stock',
    ratingAverage: null,
    ratingCount: 0,
  };
}

/**
 * The public product page and card, built from what is typed so far. Buttons inside do nothing,
 * and screen readers skip it, because the form above already says everything.
 */
export function ProductPreview({ values, savedStock, isInSheet = false }: ProductPreviewProps) {
  const [view, setView] = useState<View>('page');
  const { data: categories } = useCategories();
  const product = toPreviewProduct(values, savedStock);
  const category = categories?.find(({ id }) => id === product.categoryId);

  return (
    <section aria-labelledby="preview-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="preview-heading" className={isInSheet ? 'sr-only' : 'text-lg font-semibold'}>
            Preview
          </h2>
          <p className="text-sm text-base-content/75">
            How visitors will see it. Not saved until you save.
          </p>
        </div>
        <SegmentedControl label="Preview of" options={[...VIEWS]} value={view} onChange={setView} />
      </div>

      <ShopPreviewContext value>
        <div
          inert
          aria-hidden="true"
          data-theme="greenbasket-shop"
          className="overflow-hidden rounded-box border border-base-300 bg-base-100 font-shop text-base-content shadow-sm"
        >
          {view === 'page' ? (
            <ScaledFrame width={PAGE_WIDTH}>
              <div
                data-aisle={category?.colour}
                className={`p-8 ${category ? 'surface-aisle' : 'bg-base-200'}`}
              >
                <div className="grid items-center gap-8 sm:grid-cols-2">
                  <ProductGallery product={product} />
                  <ProductBuyBox product={product} category={category} />
                </div>
              </div>
              <div className="p-8">
                <h2 className="font-title text-6xl leading-[0.95] font-black">
                  About this product
                </h2>
                <div className="mt-6 max-w-prose text-lg">
                  {product.description.trim() ? (
                    <RichText>{product.description}</RichText>
                  ) : (
                    <p className="text-base-content/60">The description appears here.</p>
                  )}
                </div>
              </div>
            </ScaledFrame>
          ) : (
            <ul
              data-aisle={category?.colour}
              className={`grid place-items-center px-6 pt-20 pb-8 ${category ? 'surface-aisle' : 'bg-base-200'}`}
            >
              <ProductCard product={product} surface="white" className="w-56" />
            </ul>
          )}
        </div>
      </ShopPreviewContext>
    </section>
  );
}
