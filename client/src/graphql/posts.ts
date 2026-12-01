import { graphql } from '../gql';

export const POST_CARD_FIELDS = graphql(`
  fragment PostCardFields on Post {
    id
    title
    excerpt(length: 140)
    status
    createdAt
    readingTimeMinutes
    author { id name }
  }
`);

export const GET_POSTS = graphql(`
  query GetPosts($skip: Int, $take: Int, $search: String, $status: PostStatus, $authorId: ID) {
    posts(skip: $skip, take: $take, search: $search, status: $status, authorId: $authorId) {
      totalCount
      hasMore
      items { ...PostCardFields }
    }
  }
`);

export const GET_POST = graphql(`
  query GetPost($id: ID!) {
    post(id: $id) { ...PostCardFields content views }
  }
`);

export const CREATE_POST = graphql(`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) { ...PostCardFields }
  }
`);

export const SET_POST_STATUS = graphql(`
  mutation SetPostStatus($id: ID!, $status: PostStatus!) {
    updatePost(id: $id, input: { status: $status }) { id status }
  }
`);

export const DELETE_POST = graphql(`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`);

export const POST_ADDED = graphql(`
  subscription OnPostAdded {
    postAdded { id title author { id name } }
  }
`);
