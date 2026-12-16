// #164: how a person is named in pickers. The selection list
// (GET /users/for-chat) carries the username, not the e-mail.

/** "Peter Schmidt (@pschmidt)", or the name alone without a username. */
export function personLabel(user) {
  const name = `${user?.firstname ?? ''} ${user?.lastname ?? ''}`.trim();
  return user?.username ? `${name} (@${user.username})` : name;
}
