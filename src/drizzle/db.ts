import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './db/auth-schema';
import * as todoSchema from './db/todo-schema';

export const db = drizzle(process.env.DATABASE_URL!, {
    schema: {
        ...authSchema,
        ...todoSchema,
    },
});
