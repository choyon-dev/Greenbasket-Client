import { ArrowUp, Trash2 } from 'lucide-react';
import { ImagePicker } from '@/features/uploads/image-picker';

const MAX_IMAGES = 6;

interface ProductImage {
  url: string;
  alt: string;
}

interface ProductImagesFieldProps {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}

/** The first image is the one in lists and orders. */
export function ProductImagesField({ images, onChange }: ProductImagesFieldProps) {
  const moveToFront = (index: number) =>
    onChange([...images.slice(index, index + 1), ...images.filter((_, other) => other !== index)]);

  return (
    <div className="flex flex-col gap-4">
      {images.length > 0 && (
        <ol className="flex flex-col gap-3">
          {images.map((image, index) => (
            <li key={image.url} className="flex items-center gap-3">
              <img
                src={image.url}
                alt=""
                className="size-16 shrink-0 rounded-field bg-base-200 object-contain"
              />
              <input
                aria-label={`Description of image ${index + 1}`}
                placeholder="What does the image show?"
                maxLength={150}
                className="input min-w-0 flex-1"
                value={image.alt}
                onChange={(event) =>
                  onChange(
                    images.map((other, position) =>
                      position === index ? { ...other, alt: event.target.value } : other,
                    ),
                  )
                }
              />
              {index > 0 && (
                <button
                  type="button"
                  aria-label={`Make image ${index + 1} the main image`}
                  className="btn btn-circle btn-ghost"
                  onClick={() => moveToFront(index)}
                >
                  <ArrowUp aria-hidden="true" className="size-5" />
                </button>
              )}
              <button
                type="button"
                aria-label={`Remove image ${index + 1}`}
                className="btn btn-circle btn-ghost"
                onClick={() => onChange(images.filter((_, other) => other !== index))}
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ol>
      )}
      {images.length < MAX_IMAGES && (
        <ImagePicker
          label={images.length === 0 ? 'Choose an image' : 'Add another image'}
          onPick={(url) => {
            if (!images.some((image) => image.url === url)) onChange([...images, { url, alt: '' }]);
          }}
        />
      )}
    </div>
  );
}
