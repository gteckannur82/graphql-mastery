import { ApolloClient, ApolloLink, CombinedGraphQLErrors, HttpLink, InMemoryCache } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { OperationTypeNode } from 'graphql';
import { createClient } from 'graphql-ws';
import { clearToken, getToken } from './auth/token';

export const GRAPHQL_HTTP_URL: string =
  import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:3000/graphql';
export const GRAPHQL_WS_URL: string =
  import.meta.env.VITE_GRAPHQL_WS_URL ?? GRAPHQL_HTTP_URL.replace(/^http/, 'ws');

// ---------- HTTP: queries & mutations ----------
const httpLink = new HttpLink({ uri: GRAPHQL_HTTP_URL });

// Runs before every operation: adds "Authorization: Bearer <token>" if we have one
const authLink = new ApolloLink((operation, forward) => {
  const token = getToken();
  operation.setContext(({ headers = {} }) => ({
    headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  }));
  return forward(operation);
});

const errorLink = new ErrorLink(({ error }) => {
  if (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some((e) => e.extensions?.code === 'UNAUTHENTICATED') &&
    getToken()
  ) {
    clearToken();
    window.dispatchEvent(new Event('auth:logout')); // AuthProvider listens for this
  }
});

// ---------- WebSocket: subscriptions ----------
export const wsClient = createClient({
  url: GRAPHQL_WS_URL,
  // a function, so the CURRENT token is read each time the socket (re)connects
  connectionParams: () => {
    const token = getToken();
    return token ? { authorization: `Bearer ${token}` } : {};
  },
  retryAttempts: Infinity,
  shouldRetry: () => true,
});

const wsLink = new GraphQLWsLink(wsClient);

// ---------- Route each operation to the right transport ----------
const splitLink = ApolloLink.split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return def.kind === 'OperationDefinition' && def.operation === OperationTypeNode.SUBSCRIPTION;
  },
  wsLink, // true  → subscriptions over WebSocket
  ApolloLink.from([authLink, httpLink]), // false → everything else over HTTP
);

// ---------- Cache: merge "Load more" pages into one list (Chapter 18) ----------
type PostsPage = { __typename?: string; items: unknown[]; totalCount: number; hasMore: boolean };

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        posts: {
          // Lists differ by these args. skip/take are NOT included,
          // so all pages of the same filter share one cache entry.
          keyArgs: ['search', 'status', 'authorId'],

          merge(existing: PostsPage | undefined, incoming: PostsPage, { args }) {
            const skip: number = args?.skip ?? 0;
            const items = existing ? existing.items.slice(0) : [];
            // write each incoming item at its absolute position
            incoming.items.forEach((item, i) => {
              items[skip + i] = item;
            });
            return { ...incoming, items };
          },
        },
      },
    },
  },
});

export const client = new ApolloClient({
  link: ApolloLink.from([errorLink, splitLink]),
  cache,
});
