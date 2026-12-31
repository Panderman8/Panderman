import { LoginForm } from "@/components/auth-forms";
export const metadata = { title: "Masuk" };
export default async function Page({ searchParams }: PageProps<"/masuk">) {
  const { email } = await searchParams;
  return <LoginForm initialEmail={typeof email === "string" ? email : ""} />;
}
