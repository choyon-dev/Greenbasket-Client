import { ArrowRight, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { StatusMessage } from '@/components/status-message';
import {
  useCategories,
  useProductDetails,
  type Category,
  type Product,
} from '@/features/catalogue/catalogue-api';
import { getAncestors, getCategoryPath } from '@/features/catalogue/category-tree';
import { ProductCard } from '@/features/catalogue/product-card';
import { ProductBuyBox } from '@/features/product/product-buy-box';
import { ProductGallery } from '@/features/product/product-gallery';
import { ProductReviews } from '@/features/product/product-reviews';
import { PageTitle } from '@/features/store/page-title';
import { RichText } from '@/components/rich-text';
import { useGround } from '@/layouts/shop/ground';
import { ApiError } from '@/lib/api-client';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';

interface BreadcrumbProps {
  product: Product;
  category: Category | undefined;
  categories: Category[];
}

/** Home, the shop, and every category from the top of the tree down to the one of the product. */
function Breadcrumb({ product, category, categories }: BreadcrumbProps) {
  const steps = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    ...(category ? [...getAncestors(category, categories), category] : []).map(
      ({ name, path }) => ({
        label: name,
        to: getCategoryPath(path),
      }),
    ),
  ];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-1 text-sm">
        {steps.map(({ label, to }) => (
          <li key={to} className="flex items-center gap-1">
            <Link
              to={to}
              className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {label}
            </Link>
            <ChevronRight aria-hidden="true" className="size-4" />
          </li>
        ))}
        <li aria-current="page" className="font-semibold">
          {product.name}
        </li>
      </ol>
    </nav>
  );
}

function RelatedProducts({ products, category }: { products: Product[]; category: Category }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="related-heading">
      <div className={`${WIDTH} flex flex-wrap items-end justify-between gap-x-6 gap-y-2`}>
        <h2
          id="related-heading"
          className="font-title text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] font-black"
        >
          More from {category.name}
        </h2>
        <Link
          to={getCategoryPath(category.path)}
          className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold underline-offset-4 hover:underline"
        >
          Shop all {category.name}
          <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
      <ul className="mt-2 swipe-row scroll-px-4 gap-3 px-4 pt-14 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 xl:mx-auto xl:grid xl:max-w-[86rem] xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} className="w-48 xl:w-auto" />
        ))}
      </ul>
    </section>
  );
}

function ProductSkeleton() {
  return (
    <div role="status" className={`${WIDTH} grid gap-8 py-8 lg:grid-cols-2`}>
      <span className="sr-only">Loading the product</span>
      <div className="h-80 skeleton rounded-box lg:h-[28rem]" />
      <div className="flex flex-col gap-4">
        <div className="h-20 skeleton" />
        <div className="h-8 w-1/2 skeleton" />
        <div className="h-16 w-2/3 skeleton" />
        <div className="h-12 w-full max-w-sm skeleton" />
      </div>
    </div>
  );
}

/** Open to everybody. The page wears the colour of the aisle of the product. */
export function ProductPage() {
  const { slug = '' } = useParams();
  const { data, error, refetch } = useProductDetails(slug);
  const { data: categories } = useCategories();
  const bandRef = useRef<HTMLDivElement>(null);
  const category = categories?.find(({ id }) => id === data?.product.categoryId);
  useGround(category?.colour, bandRef);

  if (error) {
    if (error instanceof ApiError && error.status === 404) {
      return (
        <StatusMessage
          title="Product not found"
          description="It may be sold for good, or the link may be old."
          action={
            <Link to="/shop" className="btn btn-primary">
              Go to the shop
            </Link>
          }
        />
      );
    }
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-24">
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      </div>
    );
  }
  if (!data) return <ProductSkeleton />;

  const { product, related } = data;
  return (
    <>
      <PageTitle title={product.name} description={product.shortDescription} />
      <div
        ref={bandRef}
        data-aisle={category?.colour}
        className={`pb-10 lg:pb-16 ${category ? 'surface-aisle' : 'bg-base-200'}`}
      >
        <div className={WIDTH}>
          <Breadcrumb product={product} category={category} categories={categories ?? []} />
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <ProductGallery product={product} />
            <ProductBuyBox product={product} category={category} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-16 py-16 lg:gap-24 lg:py-24">
        <section aria-labelledby="about-heading" className={WIDTH}>
          <h2
            id="about-heading"
            className="font-title text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] font-black"
          >
            About this product
          </h2>
          <div className="mt-6 max-w-prose text-lg">
            <RichText>{product.description}</RichText>
          </div>
        </section>
        <div className={WIDTH}>
          <ProductReviews product={product} />
        </div>
        {category && <RelatedProducts products={related} category={category} />}
      </div>
    </>
  );
}
