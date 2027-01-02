import { notFound } from "next/navigation";
import Link from "next/link";
import { ArcadeGate } from "@/components/games/ArcadeGate";
import { ArcadePlayer } from "@/components/games/ArcadePlayer";
import { GameGate } from "@/components/SchoolModePanel";
import { ARCADE_GAMES, getArcadeGame } from "@/lib/arcade/games";

export function generateStaticParams() {
  return ARCADE_GAMES.filter((g) => !g.href).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const game = getArcadeGame((await params).slug);
  return { title: game ? game.name : "Games" };
}

/** /games/play/<slug>: one arcade game, framed. Open to every signed-in student; a visitor is asked for a free account. */
export default async function ArcadePlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const game = getArcadeGame((await params).slug);
  if (!game) notFound();
  const back = encodeURIComponent(`/games/play/${game.slug}`);
  return (
    <ArcadeGate
      signedOut={
        <section className="panel mx-auto max-w-lg" aria-labelledby="game-title">
          <div className="panel-body">
            <h1 id="game-title" className="text-xl font-bold text-slate-900">
              {game.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{game.blurb}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-800">The math:</span> {game.math}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">Make a free account to play it. The same account opens every game in the arcade.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/login?next=${back}`} className="btn-primary">
                Create a free account
              </Link>
              <Link href={`/login?mode=signin&next=${back}`} className="btn-secondary">
                I already have an account
              </Link>
            </div>
            <Link href="/games" className="mt-3 inline-block py-1 text-sm font-medium text-slate-500 underline underline-offset-2 hover:text-slate-800">
              Back to games
            </Link>
          </div>
        </section>
      }
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-slate-900">This game is not open yet</h1>
          <p className="mt-2 text-sm text-slate-600">
            It is still being tested.{" "}
            <Link href="/games" className="font-semibold text-indigo-700 underline">
              Back to games
            </Link>
          </p>
        </div>
      }
    >
      <GameGate slug={game.slug} name={game.name}>
        <ArcadePlayer game={game} />
      </GameGate>
    </ArcadeGate>
  );
}
