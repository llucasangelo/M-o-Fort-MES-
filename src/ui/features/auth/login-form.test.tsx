import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { LoginForm } from "./login-form";

const replaceMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, refresh: refreshMock }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    refreshMock.mockReset();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = typeof input === "string" ? input : input.url;
        if (url.endsWith("/api/auth/refresh")) {
          return new Response(null, { status: 401 });
        }
        return new Response(null, { status: 401 });
      }),
    );
  });

  it("shows the login form after session check", async () => {
    render(<LoginForm />);
    await waitFor(() => {
      expect(screen.getByLabelText("Entrar")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  it("submits credentials to the login API", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.endsWith("/api/auth/refresh")) {
        return new Response(null, { status: 401 });
      }
      return Response.json({
        user: { role: "manager" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<LoginForm />);
    await waitFor(() => {
      expect(screen.getByLabelText("Entrar")).toBeInTheDocument();
    });

    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText("voce@empresa.com"), "admin@test.com");
    await user.type(screen.getByLabelText(/^Senha/), "secret");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/login",
        expect.objectContaining({ method: "POST" }),
      );
      expect(replaceMock).toHaveBeenCalledWith("/");
    });
  });
});
