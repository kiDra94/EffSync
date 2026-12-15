import { INestApplication, ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { httpsOnly } from "./shared/presentation/https-only";
import { trustProxyHops } from "./shared/presentation/trust-proxy";

/**
 * HTTP configuration shared by main.ts and the E2E test app, so the tests
 * exercise the same prefix, pipes, headers, static files and Swagger routes
 * as production.
 */
export function configureApp(app: NestExpressApplication) {
  // M30 (T62, decision Q4): production runs behind a TLS-terminating reverse
  // proxy (README); plain HTTP is redirected there, HSTS (Helmet) stays.
  // TRUST_PROXY (#173): 2 in the Docker setup, outer proxy plus nginx
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", trustProxyHops(process.env.TRUST_PROXY));
    app.use(httpsOnly(process.env.PUBLIC_URL ?? ""));
  }
  app.use(helmet());
  // cookies are read only by /auth/refresh and /auth/logout (#149, the refresh
  // token) and by the Google callback (#152, the OAuth state)
  app.use(cookieParser());

  app.enableCors({
    // a list, so the header is only sent for a matching origin (T13): with a
    // plain string, cors answers every origin with FRONTEND_URL
    origin: [process.env.FRONTEND_URL || "http://localhost:5173"],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  app.setGlobalPrefix("api");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // #174 SR11 (L5): UPLOAD_DIR is no longer served as static files: they
  // went out without a login, also after access was withdrawn. Documents
  // stored as files are read only through GET /documents/:id/download.

  // #174 SR12 (L11): a map of the API only outside production, or on purpose
  if (swaggerEnabled(process.env)) setupSwagger(app);
}

/** Swagger UI outside production, or with ENABLE_SWAGGER=true (#174 SR12). */
function swaggerEnabled(env: NodeJS.ProcessEnv): boolean {
  return env.NODE_ENV !== "production" || env.ENABLE_SWAGGER === "true";
}

/** Every controller's @ApiTags, in the order Swagger UI shows them (M30). */
export const API_TAGS: Record<string, string> = {
  auth: "Authentication & Authorization",
  users: "User Management",
  roles: "Roles",
  permissions: "Permissions",
  tasks: "Task Management",
  documents: "Document Management",
  notes: "Personal Notes",
  "chat-rooms": "Chat Rooms",
  "chat-messages": "Chat Messages",
  notifications: "User Notifications",
  "email-preferences": "E-Mail Preferences",
  classes: "Classes and their Members",
  departments: "Departments",
  subjects: "Subjects",
  rooms: "Rooms",
  schedules: "Schedules",
  "lesson-slots": "Lesson Slots",
  metrics: "Dashboard Metrics",
  health: "Health Check",
};

function setupSwagger(app: NestExpressApplication) {
  SwaggerModule.setup("api", app, openApiDocument(app));
}

/**
 * The OpenAPI document of every route, for Swagger UI and for the operations
 * manual's API reference (#180, `npm run openapi:export`). Call it after
 * `setGlobalPrefix("api")`, so the paths carry the prefix.
 */
export function openApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle("EffSync API")
    .setDescription("School Management & Task System - AP 4.6")
    .setVersion("1.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        // CSRF (T13): decision Q3, and C2 of #149 for the refresh cookie
        description:
          "Send the access token in the Authorization header; every route except /auth/refresh and /auth/logout authenticates only this way, so a cross-site request can't carry credentials. CORS only allows FRONTEND_URL.",
      },
      "bearer",
    )
    // #149: the refresh token lives only in this httpOnly cookie
    .addCookieAuth(
      "effsync_rt",
      {
        type: "apiKey",
        in: "cookie",
        description:
          "The httpOnly refresh cookie (SameSite=Strict, Path=/api/auth) that login, 2FA, the password change and the Google sign-in set. Only /auth/refresh and /auth/logout read it, and only from FRONTEND_URL (Origin check, 403 otherwise). The browser keeps it from scripts, so these two routes can't be tried from Swagger UI; the frontend calls them.",
      },
      "refresh-cookie",
    )
    .build();
  // listed here, so Swagger UI shows the groups in this order with a text
  config.tags = Object.entries(API_TAGS).map(([name, description]) => ({
    name,
    description,
  }));

  return SwaggerModule.createDocument(app, config);
}
