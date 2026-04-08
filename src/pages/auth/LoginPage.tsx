import { EnvelopeSimple, IconContext, LockKey, Sparkle } from "phosphor-react";
import { Link, useNavigate } from "react-router-dom";
import { loginWithPassword } from "../../shared/api/auth-api";
import { Button } from "../../shared/components/atoms/Button/Button";
import { setAccessToken } from "../../shared/lib/auth-storage";
import { InputField } from "../../shared/components/atoms/Input/InputField";
import { cn } from "../../shared/utils/cn";
import { useLoginForm } from "./hooks/useLoginForm";

export function LoginPage() {
  const navigate = useNavigate();
  const form = useLoginForm();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isSubmitting, errors },
  } = form;

  return (
    <IconContext.Provider value={{ size: 20, weight: "duotone" }}>
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,60,255,0.18),transparent)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-gradient text-lg font-bold text-white shadow-lg shadow-primary/30">
              F
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Falae
            </h1>
            <p className="mt-2 max-w-sm text-sm text-text-secondary">
              Entre na plataforma para gerenciar agentes e conversas com
              excelência.
            </p>
          </div>

          <div
            className={cn(
              "w-full max-w-md rounded-2xl border border-border/80 bg-surface/95 p-8 shadow-xl shadow-slate-900/5 backdrop-blur-sm",
              "ring-1 ring-white/60",
            )}
          >
            <div className="mb-6 flex items-center gap-2 text-sm font-medium text-text-primary">
              <Sparkle className="text-primary" size={20} weight="fill" />
              Acesso à conta
            </div>

            <form
              className="space-y-5"
              onSubmit={handleSubmit(async (data) => {
                clearErrors("root");
                try {
                  const { accessToken } = await loginWithPassword({
                    email: data.email,
                    password: data.password,
                  });
                  setAccessToken(accessToken);
                  navigate("/", { replace: true });
                } catch (err) {
                  const message =
                    err instanceof Error
                      ? err.message
                      : "Não foi possível entrar.";
                  setError("root", { message });
                }
              })}
              noValidate
            >
              <InputField
                form={form}
                name="email"
                type="email"
                label="E-mail"
                autoComplete="email"
                placeholder="voce@empresa.com"
                leadingIcon={<EnvelopeSimple size={18} weight="regular" />}
              />

              <InputField
                form={form}
                name="password"
                type="password"
                label="Senha"
                autoComplete="current-password"
                placeholder="••••••••"
                leadingIcon={<LockKey size={18} weight="regular" />}
              />

              {errors.root ? (
                <p className="text-sm text-error" role="alert">
                  {errors.root.message}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary/30"
                    {...register("rememberMe")}
                  />
                  Manter conectado
                </label>
                <button
                  type="button"
                  className="text-sm font-medium text-primary transition hover:text-primary-dark"
                >
                  Esqueceu a senha?
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={isSubmitting}
                loadingText="Entrando…"
                aria-busy={isSubmitting}
              >
                Entrar
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-text-muted">
              Ambiente de desenvolvimento — consulte a API em{" "}
              <a
                href="http://localhost:3000/docs"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                localhost:3000/docs
              </a>
            </p>
          </div>

          <p className="mt-8 text-center text-sm text-text-secondary">
            <Link
              to="/"
              className="font-medium text-primary hover:text-primary-dark"
            >
              ← Voltar ao início
            </Link>
          </p>
        </div>
      </div>
    </IconContext.Provider>
  );
}
