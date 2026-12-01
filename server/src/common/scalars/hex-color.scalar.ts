import { GraphQLError, GraphQLScalarType, Kind } from 'graphql';

const HEX = /^#[0-9a-fA-F]{6}$/;

function check(value: unknown): string {
  if (typeof value !== 'string' || !HEX.test(value)) {
    throw new GraphQLError(`HexColor must look like #a1b2c3, got: ${String(value)}`);
  }
  return value.toLowerCase();
}

export const HexColor = new GraphQLScalarType<string, string>({
  name: 'HexColor',
  description: 'A 6-digit hex color, e.g. #e10098',
  serialize: check, // server → client
  parseValue: check, // client variables → server
  parseLiteral(ast) {
    // inline literals in the query text
    if (ast.kind !== Kind.STRING) throw new GraphQLError('HexColor must be a string');
    return check(ast.value);
  },
});
