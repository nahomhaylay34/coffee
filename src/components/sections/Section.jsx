export default function Section({ children, className = "" }) {
  return (
    <section className={`section container ${className}`}>
      <div className="section-content">
        {children}
      </div>
    </section>
  );
}
