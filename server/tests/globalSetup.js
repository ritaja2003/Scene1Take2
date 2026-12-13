import { MongoMemoryServer } from 'mongodb-memory-server';

// Uses MONGOMS_SYSTEM_BINARY if set (e.g. a locally installed mongod), otherwise downloads one.
let mongod;
export async function setup({ provide }) {
  mongod = await MongoMemoryServer.create();
  provide('mongoUri', mongod.getUri());
}
export async function teardown() {
  await mongod?.stop();
}
