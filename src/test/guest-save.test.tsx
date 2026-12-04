import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { GuestBanner } from "@/components/balapan/GuestBanner";

const auth = vi.hoisted(() => ({ updateUser: vi.fn(), guest: true }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: {
  getUser: async () => ({ data: { user: { id: "same-owner", is_anonymous: auth.guest } } }),
  onAuthStateChange: () => ({ data: { sub: null, subscription: { unsubscribe: vi.fn() } } }),
  updateUser: auth.updateUser,
} } }));

beforeEach(() => { auth.guest = true; auth.updateUser.mockReset(); });
afterEach(cleanup);
describe("saving guest progress", () => {
  it("updates the current identity with email and password rather than creating another account", async () => {
    auth.updateUser.mockResolvedValue({ data: { user: { id: "same-owner" } }, error: null });
    render(<GuestBanner account />);
    fireEvent.click(await screen.findByRole("button", { name: "guest.saveTitle" }));
    fireEvent.change(screen.getByLabelText("auth.email"), { target: { value: "parent@example.com" } });
    fireEvent.change(screen.getByLabelText("auth.password"), { target: { value: "test-password" } });
    fireEvent.submit(screen.getByRole("button", { name: "guest.saveCta" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(auth.updateUser).toHaveBeenCalledWith({ email: "parent@example.com", password: "test-password" }, { emailRedirectTo: `${window.location.origin}/today` }));
    expect(auth.updateUser).toHaveBeenCalledTimes(1);
  });
  it("does not show the guest saving control to permanent users", async () => {
    auth.guest = false;
    render(<GuestBanner account />);
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});