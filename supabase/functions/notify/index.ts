// Miaou Duel : envoie une notification à l'autre joueuse quand une grille est terminée.
// Secrets à définir dans Supabase (Edge Functions → Secrets) :
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (ex. "mailto:toi@exemple.fr")
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.
import webpush from "npm:web-push@3.6.7";

const BASE = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "mailto:miaou@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROOM = /^[A-Z0-9-]{10,40}$/;
const LEVELS = ["Facile", "Moyen", "Difficile", "Super difficile"];

async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${BASE}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}

type Res = { player: string; t: number; m: number; h: number };
const score = (x: Res) => x.t + 30 * x.m + 60 * x.h;
const show = (x: Res) => fmt(score(x));
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  try {
    const { room, player, duel, test } = await req.json();
    if (!ROOM.test(room) || !UUID.test(player) || (!test && !UUID.test(duel))) return json({ error: "bad input" }, 400);
    const room_ = encodeURIComponent(room);

    const players: { id: string; name: string }[] = await db(`mdk_players?room=eq.${room_}&select=id,name`);
    const me = players.find((p) => p.id === player);
    if (!me) return json({ error: "unknown player" }, 403);

    // test : une notification à soi-même, pour vérifier que le téléphone est bien abonné
    if (test) {
      const mine: { endpoint: string; sub: { endpoint: string; keys: { p256dh: string; auth: string } } }[] =
        await db(`mdk_subs?player=eq.${player}&select=endpoint,sub`);
      let sent = 0;
      for (const s of mine) {
        try {
          await webpush.sendNotification(s.sub, JSON.stringify({ title: "Miaou Duel", body: "Les notifications marchent !", tag: "test" }), { TTL: 600 });
          sent++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) await db(`mdk_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
        }
      }
      return json({ sent, subscriptions: mine.length });
    }
    const [du] = await db(`mdk_duels?id=eq.${duel}&room=eq.${room_}&select=id,d,by`);
    if (!du) return json({ error: "unknown duel" }, 404);
    const res: Res[] = await db(`mdk_results?duel=eq.${duel}&select=player,t,m,h`);
    const mine = res.find((r) => r.player === player);
    if (!mine) return json({ error: "no result yet" }, 400);

    const others = players.filter((p) => p.id !== player);
    if (!others.length) return json({ sent: 0 });
    const subs: { endpoint: string; sub: { endpoint: string; keys: { p256dh: string; auth: string } }; player: string }[] =
      await db(`mdk_subs?player=in.(${others.map((o) => o.id).join(",")})&select=endpoint,sub,player`);

    let sent = 0;
    for (const o of others) {
      const theirs = res.find((r) => r.player === o.id);
      let title: string, body: string;
      if (!theirs) {
        title = `${me.name} t'a lancé un défi !`;
        body = `Grille ${LEVELS[du.d] ?? ""} · score à battre ${fmt(score(mine))}`;
      } else {
        const a = score(theirs), b = score(mine);
        title = `${me.name} a joué ton défi`;
        body = a < b ? `Tu gagnes ! ${show(theirs)} contre ${show(mine)}` : a > b ? `${me.name} gagne : ${show(mine)} contre ${show(theirs)}` : `Égalité : ${show(mine)}`;
      }
      const payload = JSON.stringify({ title, body, tag: `duel-${duel}`, url: theirs ? "./" : `./?duel=${duel}` });
      for (const s of subs.filter((s) => s.player === o.id)) {
        try {
          await webpush.sendNotification(s.sub, payload, { TTL: 60 * 60 * 24 * 3 });
          sent++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) {
            await db(`mdk_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
          }
        }
      }
    }
    return json({ sent });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
