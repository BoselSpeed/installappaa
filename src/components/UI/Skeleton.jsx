import { cn } from '../../utils/cn';

// A monochrome loading placeholder. Pass width/height/radius to mirror the
// real content so the swap-in doesn't shift layout. The shimmer respects
// prefers-reduced-motion and never runs more than one animated node per
// placeholder, keeping scroll smooth even with several on screen.
const Skeleton = ({
  className = '',
  width,
  height,
  radius = 'rounded-lg',
  pulse = true,
}) => {
  const animate = pulse ? 'animate-pulse' : '';
  const reduced = 'reduce-motion:animate-none';
  return (
    <div
      className={cn(
        'bg-surface',
        radius,
        animate,
        reduced,
        width && `w-[${width}]`,
        height && `h-[${height}]`,
        className
      )}
      aria-hidden="true"
    />
  );
};

export { Skeleton };
