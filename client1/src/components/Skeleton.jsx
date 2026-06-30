export default function Skeleton({ width = "100%", height = "1rem", radius }) {
  return (
    <span
      className="skeleton"
      style={{
        width,
        height,
        borderRadius: radius ?? "var(--radius-sm)",
      }}
    />
  );
}
