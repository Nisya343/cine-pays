
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get("query")?.trim();
    const year = searchParams.get("year");

    if (!query) {
      return Response.json(
        { error: "Le titre du film est obligatoire." },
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

    const tmdbParams = new URLSearchParams({
      api_key: apiKey,
      query,
      language: "fr-FR",
      include_adult: "false",
    });

    if (year) {
      tmdbParams.set("year", year);
    }

    const response = await fetch(
      `https://api.themoviedb.org/3/search/movie?${tmdbParams.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      return Response.json(
        { error: "La recherche TMDB a échoué." },
        { status: response.status }
      );
    }

    const data = await response.json();

    const films = data.results.map((film: {
      id: number;
      title: string;
      original_title: string;
      release_date: string;
      overview: string;
      poster_path: string | null;
      original_language: string;
    }) => ({
      id: film.id,
      title: film.title,
      originalTitle: film.original_title,
      releaseDate: film.release_date,
      overview: film.overview,
      posterPath: film.poster_path,
      originalLanguage: film.original_language,
    }));

    return Response.json({
      totalResults: data.total_results,
      films,
    });
  } catch {
    return Response.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
