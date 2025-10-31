import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { baseProcedure, createTRPCRouter, protectedProcdure } from '../init';
import { db } from '@/drizzle/db';
import { user } from '@/drizzle/db/auth-schema';
import { nanoid } from 'nanoid';
import { todo } from '@/drizzle/db/todo-schema';

export const appRouter = createTRPCRouter({
    getUsers: protectedProcdure.query(({ ctx }) => {
        return db.query.user.findFirst({
            where: eq(user.id, ctx.auth.user.id),
        })
    }),

    // Get all todos for current user
    getTodos: protectedProcdure.query(async ({ ctx }) => {
        return db.query.todo.findMany({
            where: eq(todo.userId, ctx.auth.user.id),
            orderBy: [desc(todo.createdAt)],
        });
    }),

    // Create a new todo
    createTodo: protectedProcdure
        .input(z.object({
            title: z.string().min(1, "Title is required"),
            description: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            const newTodo = await db.insert(todo).values({
                id: nanoid(),
                userId: ctx.auth.user.id,
                title: input.title,
                description: input.description,
                completed: false,
                createdAt: new Date(),
                updatedAt: new Date(),
            }).returning();
            return newTodo[0];
        }),

    // Update a todo
    updateTodo: protectedProcdure
        .input(z.object({
            id: z.string(),
            title: z.string().min(1).optional(),
            description: z.string().optional(),
            completed: z.boolean().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { id, ...updates } = input;
            const updatedTodo = await db
                .update(todo)
                .set({ ...updates, updatedAt: new Date() })
                .where(and(
                    eq(todo.id, id),
                    eq(todo.userId, ctx.auth.user.id)
                ))
                .returning();
            return updatedTodo[0];
        }),

    // Delete a todo
    deleteTodo: protectedProcdure
        .input(z.object({
            id: z.string(),
        }))
        .mutation(async ({ ctx, input }) => {
            await db
                .delete(todo)
                .where(and(
                    eq(todo.id, input.id),
                    eq(todo.userId, ctx.auth.user.id)
                ));
            return { success: true };
        }),

    // Toggle todo completion
    toggleTodo: protectedProcdure
        .input(z.object({
            id: z.string(),
            completed: z.boolean(),
        }))
        .mutation(async ({ ctx, input }) => {
            const updatedTodo = await db
                .update(todo)
                .set({ 
                    completed: input.completed,
                    updatedAt: new Date() 
                })
                .where(and(
                    eq(todo.id, input.id),
                    eq(todo.userId, ctx.auth.user.id)
                ))
                .returning();
            return updatedTodo[0];
        }),
});

export type AppRouter = typeof appRouter;