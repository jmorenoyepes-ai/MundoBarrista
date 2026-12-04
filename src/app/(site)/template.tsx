// Se vuelve a montar en cada navegación: el contenido nuevo entra con un fundido
// corto y 6px de subida (200ms, ease-out). La barra y el footer no se mueven.
// Navegar es frecuente, así que el movimiento es mínimo; con movimiento reducido, solo fundido.
// fill "backwards": al terminar no queda ningún transform, que rompería los elementos fixed (p. ej. el gol).
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="motion-safe:animate-[mb-enter_200ms_var(--ease-out)_backwards] motion-reduce:animate-[mb-fade_150ms_ease_backwards]">{children}</div>;
}
