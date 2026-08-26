export default function BrandMark({
  size = 22,
  light = false,
  style,
}: {
  size?: number;
  light?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={`brand-mark${light ? ' brand-light' : ''}`}
      style={{ fontSize: size, ...style }}
    >
      favora<span className="brand-tld">.pics</span>
    </span>
  );
}
