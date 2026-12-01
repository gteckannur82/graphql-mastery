import { graphql } from '../gql';

export const ME_FIELDS = graphql(`
  fragment MeFields on User { id name email role }
`);

export const ME = graphql(`
  query Me { me { ...MeFields } }
`);

export const LOGIN = graphql(`
  mutation Login($input: LoginInput!) {
    login(input: $input) { accessToken user { ...MeFields } }
  }
`);

export const REGISTER = graphql(`
  mutation Register($input: RegisterInput!) {
    register(input: $input) { accessToken user { ...MeFields } }
  }
`);
