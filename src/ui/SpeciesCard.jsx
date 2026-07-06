function SpeciesCard({ species }) {
  return (
    <section className="max-w-2xl rounded-2xl bg-white/10 p-8 shadow-xl">
      <p className="mb-3 text-sm uppercase tracking-[0.3em] text-emerald-400">
        Species Engine Test
      </p>

      <h1 className="text-4xl font-bold">
        {species.identity.commonName}
      </h1>

      <p className="mt-2 italic text-slate-300">
        {species.identity.scientificName}
      </p>

      <p className="mt-6 text-slate-200">
        {species.information.distribution}
      </p>
    </section>
  );
}

export default SpeciesCard;