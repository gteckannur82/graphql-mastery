/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment MeFields on User { id name email role }\n": typeof types.MeFieldsFragmentDoc,
    "\n  query Me { me { ...MeFields } }\n": typeof types.MeDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) { accessToken user { ...MeFields } }\n  }\n": typeof types.LoginDocument,
    "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) { accessToken user { ...MeFields } }\n  }\n": typeof types.RegisterDocument,
    "\n  fragment PostCardFields on Post {\n    id\n    title\n    excerpt(length: 140)\n    status\n    createdAt\n    readingTimeMinutes\n    author { id name }\n  }\n": typeof types.PostCardFieldsFragmentDoc,
    "\n  query GetPosts($skip: Int, $take: Int, $search: String, $status: PostStatus, $authorId: ID) {\n    posts(skip: $skip, take: $take, search: $search, status: $status, authorId: $authorId) {\n      totalCount\n      hasMore\n      items { ...PostCardFields }\n    }\n  }\n": typeof types.GetPostsDocument,
    "\n  query GetPost($id: ID!) {\n    post(id: $id) { ...PostCardFields content views }\n  }\n": typeof types.GetPostDocument,
    "\n  mutation CreatePost($input: CreatePostInput!) {\n    createPost(input: $input) { ...PostCardFields }\n  }\n": typeof types.CreatePostDocument,
    "\n  mutation SetPostStatus($id: ID!, $status: PostStatus!) {\n    updatePost(id: $id, input: { status: $status }) { id status }\n  }\n": typeof types.SetPostStatusDocument,
    "\n  mutation DeletePost($id: ID!) {\n    deletePost(id: $id)\n  }\n": typeof types.DeletePostDocument,
    "\n  subscription OnPostAdded {\n    postAdded { id title author { id name } }\n  }\n": typeof types.OnPostAddedDocument,
};
const documents: Documents = {
    "\n  fragment MeFields on User { id name email role }\n": types.MeFieldsFragmentDoc,
    "\n  query Me { me { ...MeFields } }\n": types.MeDocument,
    "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) { accessToken user { ...MeFields } }\n  }\n": types.LoginDocument,
    "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) { accessToken user { ...MeFields } }\n  }\n": types.RegisterDocument,
    "\n  fragment PostCardFields on Post {\n    id\n    title\n    excerpt(length: 140)\n    status\n    createdAt\n    readingTimeMinutes\n    author { id name }\n  }\n": types.PostCardFieldsFragmentDoc,
    "\n  query GetPosts($skip: Int, $take: Int, $search: String, $status: PostStatus, $authorId: ID) {\n    posts(skip: $skip, take: $take, search: $search, status: $status, authorId: $authorId) {\n      totalCount\n      hasMore\n      items { ...PostCardFields }\n    }\n  }\n": types.GetPostsDocument,
    "\n  query GetPost($id: ID!) {\n    post(id: $id) { ...PostCardFields content views }\n  }\n": types.GetPostDocument,
    "\n  mutation CreatePost($input: CreatePostInput!) {\n    createPost(input: $input) { ...PostCardFields }\n  }\n": types.CreatePostDocument,
    "\n  mutation SetPostStatus($id: ID!, $status: PostStatus!) {\n    updatePost(id: $id, input: { status: $status }) { id status }\n  }\n": types.SetPostStatusDocument,
    "\n  mutation DeletePost($id: ID!) {\n    deletePost(id: $id)\n  }\n": types.DeletePostDocument,
    "\n  subscription OnPostAdded {\n    postAdded { id title author { id name } }\n  }\n": types.OnPostAddedDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MeFields on User { id name email role }\n"): (typeof documents)["\n  fragment MeFields on User { id name email role }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me { me { ...MeFields } }\n"): (typeof documents)["\n  query Me { me { ...MeFields } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Login($input: LoginInput!) {\n    login(input: $input) { accessToken user { ...MeFields } }\n  }\n"): (typeof documents)["\n  mutation Login($input: LoginInput!) {\n    login(input: $input) { accessToken user { ...MeFields } }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) { accessToken user { ...MeFields } }\n  }\n"): (typeof documents)["\n  mutation Register($input: RegisterInput!) {\n    register(input: $input) { accessToken user { ...MeFields } }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment PostCardFields on Post {\n    id\n    title\n    excerpt(length: 140)\n    status\n    createdAt\n    readingTimeMinutes\n    author { id name }\n  }\n"): (typeof documents)["\n  fragment PostCardFields on Post {\n    id\n    title\n    excerpt(length: 140)\n    status\n    createdAt\n    readingTimeMinutes\n    author { id name }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetPosts($skip: Int, $take: Int, $search: String, $status: PostStatus, $authorId: ID) {\n    posts(skip: $skip, take: $take, search: $search, status: $status, authorId: $authorId) {\n      totalCount\n      hasMore\n      items { ...PostCardFields }\n    }\n  }\n"): (typeof documents)["\n  query GetPosts($skip: Int, $take: Int, $search: String, $status: PostStatus, $authorId: ID) {\n    posts(skip: $skip, take: $take, search: $search, status: $status, authorId: $authorId) {\n      totalCount\n      hasMore\n      items { ...PostCardFields }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetPost($id: ID!) {\n    post(id: $id) { ...PostCardFields content views }\n  }\n"): (typeof documents)["\n  query GetPost($id: ID!) {\n    post(id: $id) { ...PostCardFields content views }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePost($input: CreatePostInput!) {\n    createPost(input: $input) { ...PostCardFields }\n  }\n"): (typeof documents)["\n  mutation CreatePost($input: CreatePostInput!) {\n    createPost(input: $input) { ...PostCardFields }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetPostStatus($id: ID!, $status: PostStatus!) {\n    updatePost(id: $id, input: { status: $status }) { id status }\n  }\n"): (typeof documents)["\n  mutation SetPostStatus($id: ID!, $status: PostStatus!) {\n    updatePost(id: $id, input: { status: $status }) { id status }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeletePost($id: ID!) {\n    deletePost(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeletePost($id: ID!) {\n    deletePost(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription OnPostAdded {\n    postAdded { id title author { id name } }\n  }\n"): (typeof documents)["\n  subscription OnPostAdded {\n    postAdded { id title author { id name } }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;