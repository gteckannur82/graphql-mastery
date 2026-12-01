import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { Request } from 'express';
import depthLimit from 'graphql-depth-limit';
import type { Context as WsContext } from 'graphql-ws';
import { join } from 'path';
import { AppController } from './app.controller.js';
import { AppResolver } from './app.resolver.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { formatGqlError } from './common/format-gql-error.js';
import { GqlThrottlerGuard } from './common/guards/gql-throttler.guard.js';
import { ComplexityPlugin } from './common/plugins/complexity.plugin.js';
import { createLoaders } from './loaders/loaders.js';
import { PostsModule } from './posts/posts.module.js';
import { PostsService } from './posts/posts.service.js';
import { PubSubModule } from './pubsub/pubsub.module.js';
import { SearchModule } from './search/search.module.js';
import { SeedService } from './seed/seed.service.js';
import { UsersModule } from './users/users.module.js';
import { UsersService } from './users/users.service.js';

const isProd = process.env.NODE_ENV === 'production';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // reads .env into process.env

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const url = config.get<string>('DATABASE_URL');
        if (url) {
          return {
            type: 'postgres',
            url,
            autoLoadEntities: true,
            synchronize: false, // never in prod
            migrations: [join(import.meta.dirname, 'migrations/*.js')], // compiled migrations
            migrationsRun: true, // apply pending ones on boot
            ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
          };
        }
        return {
          type: 'better-sqlite3',
          database: config.get<string>('DB_PATH', 'db.sqlite'),
          autoLoadEntities: true,
          synchronize: true,
          logging: false, // set to true to print every SQL query
        };
      },
    }),

    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]), // 120 requests / minute / IP

    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [UsersModule, PostsModule],
      inject: [UsersService, PostsService],
      useFactory: (usersService: UsersService, postsService: PostsService) => ({
        autoSchemaFile: isProd ? true : join(process.cwd(), 'src/schema.gql'), // in-memory in prod
        sortSchema: true,
        playground: false,
        introspection: !isProd,
        plugins: isProd ? [] : [ApolloServerPluginLandingPageLocalDefault()],
        includeStacktraceInErrorResponses: !isProd,
        formatError: formatGqlError,
        validationRules: [depthLimit(7)],

        subscriptions: {
          'graphql-ws': {
            // Runs once when a WebSocket connects. The client sends its token
            // in connectionParams (browsers can't set headers on WebSockets).
            onConnect: (ctx: WsContext) => {
              (ctx.extra as Record<string, unknown>).authorization =
                ctx.connectionParams?.authorization;
            },
          },
        },

        // HTTP requests get { req }; WebSocket operations get { extra }.
        // We build a request-like object for WS so guards work unchanged.
        context: ({ req, extra }: { req?: Request; extra?: { authorization?: string } }) => ({
          req: req ?? ({ headers: { authorization: extra?.authorization } } as unknown as Request),
          loaders: createLoaders(usersService, postsService),
        }),
      }),
    }),

    PubSubModule,
    UsersModule,
    PostsModule,
    AuthModule,
    SearchModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AppResolver,
    SeedService,
    ComplexityPlugin,
    { provide: APP_GUARD, useClass: GqlThrottlerGuard },
  ],
})
export class AppModule {}
