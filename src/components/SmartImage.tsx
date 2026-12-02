import Image from "next/image";

interface SmartImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  className?: string;
}

export function SmartImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  loading,
  className = "",
}: SmartImageProps) {
  const safeSrc =
    src && (src.startsWith("/") || src.startsWith("https://"))
      ? src
      : "/images/cat-audio.jpg";

  const isUnoptimized =
    safeSrc.startsWith("/uploads/") || safeSrc.toLowerCase().endsWith(".svg");

  const resolvedLoading = priority ? undefined : (loading ?? "lazy");

  if (fill) {
    return (
      <Image
        src={safeSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={resolvedLoading}
        decoding="async"
        unoptimized={isUnoptimized}
        className={className}
      />
    );
  }

  return (
    <Image
      src={safeSrc}
      alt={alt}
      width={width ?? 800}
      height={height ?? 600}
      sizes={sizes}
      priority={priority}
      loading={resolvedLoading}
      decoding="async"
      unoptimized={isUnoptimized}
      className={className}
    />
  );
}
