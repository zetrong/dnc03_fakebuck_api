import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';

@Injectable()
export class HashService {
  /** Hashes with Argon2id using argon2's default cost settings. */
  hash(plain: string): Promise<string> {
    return argon2.hash(plain);
  }

  /** Whether `plain` is the value that produced `hash`. */
  verify(hash: string, plain: string): Promise<boolean> {
    return argon2.verify(hash, plain);
  }
}
