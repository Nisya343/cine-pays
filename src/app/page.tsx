import CsvImporter from "@/components/importer/CsvImporter";
export default function Home() {
  return (
    <main className="min-h-screen bg-[#111111] text-white">

      {/* Barre de navigation */}
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">
        <div className="text-xl font-bold tracking-tight">
          CINE<span className="text-red-500">PAYS</span>
        </div>

        <span className="text-sm text-gray-400">
          Explorer son cinéma
        </span>
      </nav>

      {/* Présentation principale */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-28 text-center">

        <span className="mb-6 rounded-full border border-red-500/30 px-4 py-2 text-xs uppercase tracking-widest text-red-400">
          Votre cinéma, sans frontières
        </span>

        <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          D&apos;où viennent les films que vous regardez ?
        </h1>

        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-gray-400">
          Analysez votre historique Letterboxd et découvrez
          les pays qui composent votre culture cinématographique.
        </p>

        <CsvImporter />

        <p className="mt-4 text-sm text-gray-500">
          Gratuit · Sans inscription · Vos données restent privées
        </p>
      </section>

      {/* Présentation des fonctionnalités */}
      <section className="mx-auto grid max-w-5xl gap-5 px-6 pb-24 md:grid-cols-3">

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 text-2xl">🌍</div>
          <h2 className="font-semibold">Explorer le monde</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Découvrez la provenance géographique des films
            de votre historique.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 text-2xl">📊</div>
          <h2 className="font-semibold">Comprendre ses habitudes</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Analysez vos préférences et la diversité
            de vos découvertes cinématographiques.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 text-2xl">🎬</div>
          <h2 className="font-semibold">Explorer autrement</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Identifiez les cinématographies que vous
            connaissez peu ou pas encore.
          </p>
        </div>

      </section>

      {/* Pied de page */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        Une nouvelle façon d&apos;explorer sa cinéphilie.
      </footer>

    </main>
  );
}
