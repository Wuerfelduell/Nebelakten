// Codex-Runde 10: Pakete, die schon zu vorhandenen Inhalten passen (Rest liegt nur in docs/story).
export const POST_FILES = ['briefe', 'beilagen', 'post'];

/** DI Post: 91 Briefe, 11 Beilagen, Schalter-/Büro-/Notizbuchzeilen. */
export function postPack({ briefe, beilagen, post }) {
  return { name: 'post', post: { briefe, beilagen, post } };
}
