import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { ipDe } from "@/lib/ip";
import { permitido } from "@/lib/limite";
import { usuarioDemo, verificarCredenciales, type Quien } from "@/lib/panel";

class Bloqueado extends CredentialsSignin {
  code = "bloqueado";
}

const comoUsuario = (q: Quien) => ({ id: String(q.id), email: q.email, name: q.nombre, esDemo: q.esDemo });

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/panel/login" },
  providers: [
    Credentials({
      id: "clave",
      credentials: { email: {}, clave: {} },
      async authorize(c) {
        // Freno a la fuerza bruta: 5 intentos por hora y por IP, como los formularios públicos.
        if (!(await permitido(await ipDe(), "login"))) throw new Bloqueado();
        const q = await verificarCredenciales(String(c.email ?? ""), String(c.clave ?? ""));
        return q ? comoUsuario(q) : null;
      },
    }),
    // «Entrar como agente de ejemplo»: solo puede abrir la cuenta de demostración, sin contraseña.
    Credentials({
      id: "demo",
      credentials: {},
      async authorize() {
        const q = await usuarioDemo();
        return q ? comoUsuario(q) : null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = Number(user.id);
        token.esDemo = (user as { esDemo?: boolean }).esDemo ?? false;
      }
      return token;
    },
    session({ session, token }) {
      session.user.uid = token.uid as number;
      session.user.esDemo = token.esDemo as boolean;
      return session;
    },
  },
});

declare module "next-auth" {
  interface Session {
    user: { uid: number; esDemo: boolean; name?: string | null; email?: string | null };
  }
}

/** Para páginas y acciones del panel: devuelve el agente con sesión o manda al login. */
export async function exigirAgente(): Promise<Quien> {
  const s = await auth();
  if (!s?.user?.uid) redirect("/panel/login");
  return { id: s.user.uid, email: s.user.email ?? "", nombre: s.user.name ?? "", esDemo: s.user.esDemo };
}
