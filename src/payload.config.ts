import path from "node:path";
import { fileURLToPath } from "node:url";
import { getCloudflareContext, type CloudflareContext } from "@opennextjs/cloudflare";
import { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import { r2Storage } from "@payloadcms/storage-r2";
import { buildConfig, type PayloadLogger } from "payload";
import type { GetPlatformProxyOptions } from "wrangler";
import { Articles } from "./collections/Articles";
import { BookFiles } from "./collections/BookFiles";
import { BookOrders } from "./collections/BookOrders";
import { Books } from "./collections/Books";
import { Media } from "./collections/Media";
import { Orders } from "./collections/Orders";
import { Policies } from "./collections/Policies";
import { Products } from "./collections/Products";
import { Stock } from "./collections/Stock";
import { Users } from "./collections/Users";
import { globals } from "./globals";
import { revalidateEndpoint } from "./payload/endpoints";
import { bookCheckoutEndpoint, bookDownloadEndpoint, checkoutEndpoint, paystackWebhookEndpoint } from "./store/endpoints";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";

// Outside the Worker (the payload CLI, next dev and next build), bindings come from Wrangler instead.
const inWorker = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

// Only the deploy's migration step reaches the live D1 database; everything else runs on a local copy.
async function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  const { getPlatformProxy } = await import(/* webpackIgnore: true */ `${"__wrangler".replaceAll("_", "")}`);
  return getPlatformProxy({
    environment: process.env.CLOUDFLARE_ENV,
    remoteBindings: process.env.CLOUDFLARE_REMOTE_BINDINGS === "true",
  } satisfies GetPlatformProxyOptions);
}

// `next build` only collects the admin routes, which render on request, so it needs no bindings.
const isNextBuild = process.env.NEXT_PHASE === "phase-production-build";

const cloudflare = inWorker
  ? await getCloudflareContext({ async: true })
  : isNextBuild
    ? ({ env: {} } as CloudflareContext)
    : await getCloudflareContextFromWrangler();

// Photos are served from the media bucket's public domain (MEDIA_ORIGIN in wrangler.jsonc) wherever
// the live bucket is in use; local copies go through Payload's own file route.
const mediaOrigin =
  process.env.MEDIA_ORIGIN ||
  (process.env.CLOUDFLARE_REMOTE_BINDINGS === "true" ? "https://media.byjoshuablack.com" : undefined);

// Payload's default pretty logger relies on Node APIs that Workers lack.
// Errors keep their message and stack, which JSON.stringify would otherwise drop.
const serialize = (_key: string, value: unknown) =>
  value instanceof Error ? { name: value.name, message: value.message, stack: value.stack } : value;

const log = (level: string, write: (line: string) => void) => (objOrMsg: object | string, msg?: string) =>
  write(
    JSON.stringify(
      typeof objOrMsg === "string" ? { level, msg: objOrMsg } : { level, ...objOrMsg, msg: msg ?? (objOrMsg as { msg?: string }).msg },
      serialize,
    ),
  );

const workerLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || "info",
  trace: log("trace", console.debug),
  debug: log("debug", console.debug),
  info: log("info", console.log),
  warn: log("warn", console.warn),
  error: log("error", console.error),
  fatal: log("fatal", console.error),
  silent: () => {},
} as unknown as PayloadLogger;

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " | Joshua Black" },
  },
  collections: [Products, Articles, Media, Orders, Stock, Policies, Books, BookFiles, BookOrders, Users],
  globals,
  // The private ebook bucket, for download links (src/store/books.ts).
  custom: { books: cloudflare.env.BOOKS },
  endpoints: [revalidateEndpoint, checkoutEndpoint, paystackWebhookEndpoint, bookCheckoutEndpoint, bookDownloadEndpoint],
  // Workers cap PBKDF2 at 100,000 iterations; Payload's default of 600,000 fails there.
  auth: { passwordHashIterations: 100000 },
  secret: process.env.PAYLOAD_SECRET || "",
  graphQL: { disable: true },
  telemetry: false,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  // Schema changes always go through migrations, so dev runs never alter the database on their own.
  db: sqliteD1Adapter({ binding: cloudflare.env.D1, push: false }),
  logger: isProduction ? workerLogger : undefined,
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: {
        media: mediaOrigin
          ? {
              generateFileURL: ({ filename, prefix }) =>
                `${mediaOrigin}/${[prefix, filename].filter(Boolean).map((part) => part!.split("/").map(encodeURIComponent).join("/")).join("/")}`,
            }
          : true,
      },
    }),
    // Paid PDFs go to a bucket with no public address; only signed-in admins and download links reach them.
    r2Storage({ bucket: cloudflare.env.BOOKS!, collections: { bookFiles: true } }),
  ],
});
