import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // the SDL that NestJS writes on every start (Chapter 4)
  schema: '../server/src/schema.gql',
  // every file that may contain graphql(`...`) calls
  documents: ['src/**/*.{ts,tsx}', '!src/gql/**/*'],
  ignoreNoDocuments: true,
  generates: {
    './src/gql/': {
      preset: 'client',
      presetConfig: {
        fragmentMasking: false, // keep fragment fields directly on the result (simpler)
      },
      config: {
        useTypeImports: true, // required by Vite's verbatimModuleSyntax
        enumsAsTypes: true, // 'DRAFT' | 'PUBLISHED' unions instead of TS enums
        nonOptionalTypename: true, // include __typename in result types (needed for optimisticResponse)
        scalars: {
          DateTime: 'string', // JSON has no Date: DateTime arrives as an ISO string
          HexColor: 'string',
        },
      },
    },
  },
};

export default config;
