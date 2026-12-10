// Nested under the dashboard root layout, which already renders <html> and <body>.
export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
