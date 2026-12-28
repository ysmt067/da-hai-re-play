import type { Server } from "node:http";

export async function withServer(
  app: { listen: (port: number, cb: () => void) => Server },
  run: (base: string) => Promise<void>,
): Promise<void> {
  const server = app.listen(0, () => {});
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}
