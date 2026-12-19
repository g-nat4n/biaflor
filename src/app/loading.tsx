export default function Loading() {
  return (
    <div className="container-main flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16">
      <span className="product-load-spin" aria-hidden />
      <p className="text-sm text-muted">Carregando a loja...</p>
    </div>
  );
}
