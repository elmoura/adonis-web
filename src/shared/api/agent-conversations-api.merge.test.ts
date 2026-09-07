import { describe, expect, it } from "vitest";
import { mergeConversationMessagesPages } from "./agent-conversations-api";

describe("mergeConversationMessagesPages", () => {
  it("remove duplicados por id e ordena por sentAt ascendente", () => {
    const pages = [
      {
        items: [
          {
            id: "b",
            direction: "inbound" as const,
            body: "segunda",
            sentAt: "2024-01-02T12:00:00.000Z",
          },
        ],
        page: 1,
        pageSize: 50,
        total: 2,
      },
      {
        items: [
          {
            id: "a",
            direction: "outbound" as const,
            body: "primeira",
            sentAt: "2024-01-01T12:00:00.000Z",
          },
          {
            id: "b",
            direction: "inbound" as const,
            body: "dup",
            sentAt: "2024-01-02T12:00:00.000Z",
          },
        ],
        page: 2,
        pageSize: 50,
        total: 2,
      },
    ];

    const merged = mergeConversationMessagesPages(pages);

    expect(merged.map((m) => m.id)).toEqual(["a", "b"]);
    // Última página processada no array sobrescreve o mesmo id (Map).
    expect(merged.find((m) => m.id === "b")?.body).toBe("dup");
  });
});
