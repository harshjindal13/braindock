/* The signed-in session, kept in localStorage. The backend issues a
   stateless JWT and has no logout endpoint, so signing out is clearing these
   keys. The username is what the person typed at sign-in: the API never
   returns it. Sessions from before it was stored have a token and no name. */

const TOKEN_KEY = "token";
const USERNAME_KEY = "braindock-username";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getUsername = () => localStorage.getItem(USERNAME_KEY);

export function saveSession(token: string, username: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}
