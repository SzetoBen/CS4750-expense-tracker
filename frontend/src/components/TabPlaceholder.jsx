export default function TabPlaceholder({ title, description }) {
  return (
    <div className="bg-white border border-border rounded-xl p-10 text-center shadow-2xs">
      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-olive mb-2">
        Coming Next
      </p>
      <h2 className="font-serif text-2xl font-medium text-ink mb-2">{title}</h2>
      <p className="text-sm text-muted max-w-md mx-auto">{description}</p>
    </div>
  );
}

