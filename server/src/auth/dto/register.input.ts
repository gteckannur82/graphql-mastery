import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';

@InputType()
export class RegisterInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @Length(2, 50)
  name: string;

  @Field()
  @IsString()
  @MinLength(8)
  password: string;
}
