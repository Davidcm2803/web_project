export function SectionTitle({ title, subtitle, compact = false }) {
  return (
    <div className={compact ? 'popular_tours' : 'tittle-container'}>
      <h3 className={compact ? 'title-seccionA' : 'title-seccion'}>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
      <div className="orange-line-wrapper">
        <div className="orange-line" />
      </div>
    </div>
  );
}
