
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !/^\d+$/.test(id)) {
      return Response.json(
        { error: "Un identifiant TMDB valide est obligatoire." },
        { status: 400 }
      );
    }

    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "La clé API TMDB est introuvable." },
        { status: 500 }
      );
    }

    const params = new URLSearchParams({
      api_key: apiKey,
      language: "fr-FR",
    });

    const response = await fetch(
      `https://api.themoviedb.org/3/movie/${id}?${params.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      return Response.json(
        { error: "Impossible de récupérer les informations du film." },
        { status: response.status }
      );
    }

    const film = await response.json();

    return Response.json({
      id: film.id,
      title: film.title,
      originalTitle: film.original_title,
      releaseDate: film.release_date,
      productionCountries: film.production_countries.map(
        (country: {
          iso_3166_1: string;
          name: string;
        }) => ({
          code: country.iso_3166_1,
          name: country.name,
        })
      ),
    });
  } catch {
    return Response.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
