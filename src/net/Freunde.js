// Freunde & Koop-Einladungen über Supabase (Tabellen/Funktionen: docs/supabase/nebelakten_freunde.sql).
// Alles läuft mit der Anmeldung aus Cloud.js; ohne Konto wird hier nichts aufgerufen.
import { client, currentUser } from './Cloud.js';
import { suggestName, cleanName } from '../core/Freunde.js';

const PROFILE_FIELDS = 'user_id,display_name,friend_code';

/** Jeder Kontowechsel bekommt eine eigene Freundesliste, auch bei noch laufenden Anfragen. */
export function bindFriendAccount(ui, makeFriends) {
  let uid = null;
  ui.friends = makeFriends();
  return (nextUid) => {
    if (uid === nextUid) return;
    uid = nextUid;
    ui.friends.stop();
    ui.frNameDraft = null;
    ui.frAddDraft = null;
    ui.friends = makeFriends();
    if (uid) ui.friends.start();
    ui.friends.rerender(true);
  };
}

async function rpc(name, args = {}) {
  const sb = await client();
  if (!currentUser()) throw new Error('nicht angemeldet');
  const { data, error } = await sb.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Eigenes Profil holen, beim ersten Mal anlegen (Name aus dem Konto, bei Gleichheit mit Zahl). */
export async function ensureProfile() {
  const data = await rpc('nebelakten_ensure_profile', { p_name: suggestName(currentUser()) });
  const row = Array.isArray(data) ? data[0] : data;
  return row ? { user_id: row.user_id, display_name: row.display_name, friend_code: row.friend_code } : null;
}

/** Anzeigenamen ändern. Wirft { code: 'name_taken' }, wenn ein anderes Konto den Namen schon hat. */
export async function setName(name) {
  const sb = await client();
  const u = currentUser();
  if (!u) throw new Error('nicht angemeldet');
  const { data, error } = await sb.from('nebelakten_profiles').update({ display_name: cleanName(name) }).eq('user_id', u.id).select(PROFILE_FIELDS).maybeSingle();
  if (error) {
    if (error.code === '23505') throw Object.assign(new Error('name taken'), { code: 'name_taken' });
    if (error.code === '23514') throw Object.assign(new Error('bad name'), { code: 'name_bad' });
    throw error;
  }
  return data;
}

export const friendList = async () => (await rpc('nebelakten_friend_list')) ?? [];
/** Freund per genauem Namen oder Freundescode. Rückgabe { result, name }. */
export const addFriend = (query) => rpc('nebelakten_add_friend', { p_query: String(query ?? '').trim() });
export const answerFriend = (userId, accept) => rpc('nebelakten_answer_friend', { p_other: userId, p_accept: !!accept });

/** Freundschaft beenden oder eigene Anfrage zurückziehen. */
export async function removeFriend(userId) {
  const sb = await client();
  const me = currentUser()?.id;
  if (!me) throw new Error('nicht angemeldet');
  const [a, b] = me < userId ? [me, userId] : [userId, me];
  const { error } = await sb.from('nebelakten_friends').delete().eq('user_a', a).eq('user_b', b);
  if (error) throw error;
}

/** Lebenszeichen: meldet „online“ + Tätigkeit und holt offene Einladungen an mich. */
export const ping = async (activity) => (await rpc('nebelakten_ping', { p_activity: activity })) ?? [];

/** Freund in den eigenen Raum einladen (eine neue Einladung ersetzt die alte, gilt 10 Minuten). */
export async function invite(userId, roomCode) {
  const sb = await client();
  const me = currentUser()?.id;
  if (!me) throw new Error('nicht angemeldet');
  const { error } = await sb.from('nebelakten_invites').upsert({ from_user: me, to_user: userId, room_code: roomCode }, { onConflict: 'from_user,to_user' });
  if (error) throw error;
}

/** Einladung erledigt (angenommen oder abgelehnt): beim Empfänger löschen. Raum schließen: alle eigenen löschen. */
export async function dropInvite(fromUser) {
  const sb = await client();
  const me = currentUser()?.id;
  if (!me) return;
  const { error } = await sb.from('nebelakten_invites').delete().eq('from_user', fromUser).eq('to_user', me);
  if (error) throw error;
}
export async function dropMyInvites() {
  const sb = await client();
  const me = currentUser()?.id;
  if (!me) return;
  await sb.from('nebelakten_invites').delete().eq('from_user', me);
}
