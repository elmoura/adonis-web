/** Parser incremental de blocos SSE (W3C). */

export type SseFrame = {
  id: string;
  event: string;
  /** JSON string ou texto agregado das linhas `data:` */
  dataLines: string[];
};

/**
 * Extrai blocos completos (`\n\n`) do buffer e devolve o restante incompleto.
 */
export function extractSseBlocks(buffer: string): { blocks: string[]; rest: string } {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const parts = normalized.split("\n\n");
  const rest = parts.pop() ?? "";
  const blocks = parts.filter((b) => b.trim().length > 0);
  return { blocks, rest };
}

export function parseSseBlock(block: string): SseFrame | null {
  const lines = block.split("\n").filter((l) => l.length > 0);
  let id = "";
  let event = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith(":")) {
      continue;
    }
    const colon = line.indexOf(":");
    const field = colon >= 0 ? line.slice(0, colon) : line;
    let value = colon >= 0 ? line.slice(colon + 1) : "";
    if (value.startsWith(" ")) {
      value = value.slice(1);
    }
    if (field === "id") {
      id = value;
    } else if (field === "event") {
      event = value;
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  return { id, event, dataLines };
}

export function joinSseData(dataLines: string[]): string {
  return dataLines.join("\n");
}
